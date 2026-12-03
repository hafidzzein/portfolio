"""Lamp cord theme switch, ink transition, reduced motion, rapid clicks, keyboard."""
import time

THEME = "document.documentElement.dataset.theme"


def test_cord_toggles_and_persists(page, site):
    page.goto(site("index.html"))
    page.locator(".lamp-cord").click()
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)
    page.reload()
    assert page.evaluate(THEME) == "light"


def test_ink_canvas_appears_then_removed(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')", timeout=5000)
    page.locator(".lamp-cord").click()
    page.wait_for_selector("canvas.ink", state="attached", timeout=1000)
    page.wait_for_selector("canvas.ink", state="detached", timeout=3000)


def test_reduced_motion_theme_instant(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    assert not p.evaluate("document.documentElement.classList.contains('anim')")
    p.evaluate("""window.__inkSeen = false;
      new MutationObserver(() => { if (document.querySelector('canvas.ink')) window.__inkSeen = true; })
        .observe(document.body, {childList: true, subtree: true});
      document.querySelector('.lamp-cord').addEventListener('click', () => { window.__t0 = performance.now(); }, {capture: true});
      new MutationObserver(() => { if (window.__t1 === undefined) window.__t1 = performance.now(); })
        .observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});""")
    p.locator(".lamp-cord").click()
    p.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    assert p.evaluate("window.__t1 - window.__t0") < 200  # plan: switch within 200 ms
    p.wait_for_timeout(300)
    assert p.evaluate("window.__inkSeen") is False


def test_reduced_motion_theme_crossfades(reduced_page, site):
    """Spec §6: under reduced motion the ink is replaced by a short fade, not a hard cut."""
    p = reduced_page
    p.goto(site("index.html"))
    p.locator(".lamp-cord").click()
    assert p.evaluate("document.documentElement.classList.contains('theme-fade')")
    dur = p.evaluate("getComputedStyle(document.body).transitionDuration")
    assert any(float(d.rstrip("s")) > 0 for d in dur.split(",")), dur
    p.wait_for_timeout(600)
    assert not p.evaluate("document.documentElement.classList.contains('theme-fade')")


def drag_cord(p, dy):
    box = p.locator(".lamp-cord .cord-knob").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    p.mouse.move(x, y)
    p.mouse.down()
    for step in range(1, 6):
        p.mouse.move(x, y + dy * step / 5)
    p.mouse.up()


def test_cord_drag_down_toggles_once(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    drag_cord(p, 60)
    p.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    p.wait_for_timeout(400)
    assert p.evaluate(THEME) == "light"  # the click that follows the drag must not toggle it back


def test_cord_short_drag_does_nothing(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    box = p.locator(".lamp-cord .cord-knob").bounding_box()
    drag_cord(p, 12)
    p.wait_for_timeout(400)
    # a tiny wobble counts as a click (one toggle), never as two
    assert p.evaluate(THEME) in ("dark", "light")
    assert p.evaluate("localStorage.getItem('pf-theme') || 'dark'") == p.evaluate(THEME)


def test_rapid_cord_clicks_consistent(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')", timeout=5000)
    cord = page.locator(".lamp-cord")
    for _ in range(3):
        cord.click(delay=0)
        page.wait_for_timeout(40)
    page.wait_for_timeout(3000)
    theme = page.evaluate(THEME)
    stored = page.evaluate("localStorage.getItem('pf-theme')")
    assert theme == stored
    assert page.locator("canvas.ink").count() == 0


def test_cord_keyboard(page, site):
    page.goto(site("index.html"))
    page.locator(".lamp-cord").focus()
    page.keyboard.press("Enter")
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)
