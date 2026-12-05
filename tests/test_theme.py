"""Header theme switch, ink transition, reduced motion, rapid clicks, keyboard."""
import time

THEME = "document.documentElement.dataset.theme"


def test_switch_toggles_and_persists(page, site):
    page.goto(site("index.html"))
    page.locator(".theme-switch").click()
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)
    page.reload()
    assert page.evaluate(THEME) == "light"


def test_ink_canvas_appears_then_removed(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')", timeout=5000)
    page.locator(".theme-switch").click()
    page.wait_for_selector("canvas.ink", state="attached", timeout=1000)
    page.wait_for_selector("canvas.ink", state="detached", timeout=3000)


def test_reduced_motion_theme_instant(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    assert not p.evaluate("document.documentElement.classList.contains('anim')")
    p.evaluate("""window.__inkSeen = false;
      new MutationObserver(() => { if (document.querySelector('canvas.ink')) window.__inkSeen = true; })
        .observe(document.body, {childList: true, subtree: true});
      document.querySelector('.theme-switch').addEventListener('click', () => { window.__t0 = performance.now(); }, {capture: true});
      new MutationObserver(() => { if (window.__t1 === undefined) window.__t1 = performance.now(); })
        .observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});""")
    p.locator(".theme-switch").click()
    p.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    assert p.evaluate("window.__t1 - window.__t0") < 200  # plan: switch within 200 ms
    p.wait_for_timeout(300)
    assert p.evaluate("window.__inkSeen") is False


def test_reduced_motion_theme_crossfades(reduced_page, site):
    """Spec §6: under reduced motion the ink is replaced by a short fade, not a hard cut."""
    p = reduced_page
    p.goto(site("index.html"))
    p.locator(".theme-switch").click()
    assert p.evaluate("document.documentElement.classList.contains('theme-fade')")
    dur = p.evaluate("getComputedStyle(document.body).transitionDuration")
    assert any(float(d.rstrip("s")) > 0 for d in dur.split(",")), dur
    p.wait_for_timeout(600)
    assert not p.evaluate("document.documentElement.classList.contains('theme-fade')")


def test_switch_state_follows_the_theme(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    sw = p.locator("#nav .nav-inner .theme-switch")
    assert sw.get_attribute("role") == "switch" and sw.get_attribute("aria-label") == "Light theme"
    assert sw.get_attribute("aria-checked") == "false"
    sw.click()
    p.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    assert sw.get_attribute("aria-checked") == "true"
    p.reload()
    p.wait_for_timeout(500)
    assert p.locator(".theme-switch").get_attribute("aria-checked") == "true"
    assert p.locator(".lamp-cord").count() == 0


def test_switch_works_on_a_phone(mobile_page, site):
    mobile_page.goto(site("index.html"))
    mobile_page.wait_for_timeout(900)
    mobile_page.locator("#nav .theme-switch").tap()
    mobile_page.wait_for_function(f"{THEME} === 'light'", timeout=3000)


def test_rapid_switch_clicks_consistent(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')", timeout=5000)
    switch = page.locator(".theme-switch")
    for _ in range(3):
        switch.click(delay=0)
        page.wait_for_timeout(40)
    page.wait_for_timeout(3000)
    theme = page.evaluate(THEME)
    stored = page.evaluate("localStorage.getItem('pf-theme')")
    assert theme == stored
    assert page.locator("canvas.ink").count() == 0


def test_switch_keyboard(page, site):
    page.goto(site("index.html"))
    page.locator(".theme-switch").focus()
    page.keyboard.press("Enter")
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)
