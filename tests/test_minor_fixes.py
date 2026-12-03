"""Deferred-minor fixes: door fade under reduced motion, CDN independence, hover under reduced motion."""
import time

from playwright.sync_api import Error as PWError


def test_reduced_motion_door_fades_then_navigates(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    door = p.locator('#doors a.door[data-field="data"]')
    door.scroll_into_view_if_needed()
    door.click()
    assert p.evaluate("document.body.classList.contains('leaving')")
    p.wait_for_url("**/data.html", timeout=3000)


def test_hanging_cdn_does_not_block_content(_browser, site):
    """A CDN that never answers must not keep the page blank."""
    ctx = _browser.new_context(viewport={"width": 1440, "height": 900})
    ctx.route("**/cdn.jsdelivr.net/**", lambda route: None)  # never fulfilled: hangs
    page = ctx.new_page()
    t0 = time.monotonic()
    try:
        page.goto(site("index.html"), wait_until="domcontentloaded", timeout=10000)
        page.wait_for_selector("#hero h1", state="visible", timeout=3000)
        elapsed = time.monotonic() - t0
        assert elapsed < 3, elapsed
        assert page.locator("#doors a.door").count() == 4
        assert not page.evaluate("document.documentElement.classList.contains('anim')")
    finally:
        ctx.close()


def test_gsap_without_scrolltrigger_falls_back(_browser, site):
    ctx = _browser.new_context(viewport={"width": 1440, "height": 900})
    ctx.route("**/ScrollTrigger.min.js", lambda route: route.abort())
    page = ctx.new_page()
    page.goto(site("index.html"))
    page.wait_for_timeout(1200)
    assert not page.evaluate("document.documentElement.classList.contains('anim')")
    heads = page.locator("#story .group-year")
    heads.first.scroll_into_view_if_needed()
    assert heads.first.is_visible()
    ctx.close()


def test_reduced_motion_door_hover_static(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    door = p.locator('#doors a.door[data-field="finance"]')
    door.scroll_into_view_if_needed()
    door.hover()
    p.wait_for_timeout(700)
    t = p.evaluate("getComputedStyle(document.querySelector('#doors a.door[data-field=\"finance\"] .door-panel')).transform")
    assert t == "none", t
