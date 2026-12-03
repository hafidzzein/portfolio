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
    p.evaluate("window.__inkSeen = false; new MutationObserver(() => { if (document.querySelector('canvas.ink')) window.__inkSeen = true; }).observe(document.body, {childList: true, subtree: true})")
    t0 = time.monotonic()
    p.locator(".lamp-cord").click()
    p.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    assert time.monotonic() - t0 < 0.6
    p.wait_for_timeout(300)
    assert p.evaluate("window.__inkSeen") is False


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
