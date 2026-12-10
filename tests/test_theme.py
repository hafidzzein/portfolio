"""Header theme switch, reveal transition, reduced motion, rapid clicks, keyboard."""
import time

THEME = "document.documentElement.dataset.theme"


def test_switch_toggles_and_persists(page, site):
    page.goto(site("index.html"))
    page.locator(".theme-switch").click()
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)
    page.reload()
    assert page.evaluate(THEME) == "light"


VT = "document.documentElement.classList.contains('theme-vt')"
TIME_SWITCH = """window.__t1 = undefined;
  document.querySelector('.theme-switch').addEventListener('click', () => { window.__t0 = performance.now(); }, {capture: true});
  new MutationObserver(() => { if (window.__t1 === undefined && document.documentElement.dataset.theme === 'light') window.__t1 = performance.now(); })
    .observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});"""


def ready(p, site):
    p.goto(site("index.html"))
    p.wait_for_function("document.documentElement.classList.contains('anim')", timeout=5000)
    p.wait_for_timeout(600)


def test_new_theme_opens_from_the_switch_without_a_pause(page, site):
    ready(page, site)
    page.evaluate(TIME_SWITCH)
    page.locator(".theme-switch").click()
    page.wait_for_function("document.getAnimations().some(a => a.animationName === 'theme-reveal')", timeout=1000)
    assert page.evaluate("window.__t1 - window.__t0") < 250  # the new colours are there at once, not after a wipe
    box = page.locator(".theme-switch").bounding_box()
    at = page.evaluate("[parseFloat(document.documentElement.style.getPropertyValue('--vt-x')), parseFloat(document.documentElement.style.getPropertyValue('--vt-y'))]")
    assert abs(at[0] - (box["x"] + box["width"] / 2)) < 2 and abs(at[1] - (box["y"] + box["height"] / 2)) < 2
    assert page.locator("canvas.ink").count() == 0
    page.wait_for_function(f"!{VT}", timeout=1200)  # over in about half a second
    assert page.console_errors == []


def test_both_directions_open_the_same_way(page, site):
    ready(page, site)
    for want in ("light", "dark"):
        page.locator(".theme-switch").click()
        page.wait_for_function("document.getAnimations().some(a => a.animationName === 'theme-reveal')", timeout=1000)
        page.wait_for_function(f"!{VT} && {THEME} === '{want}'", timeout=1500)


def test_browser_without_view_transitions_fades(page, site):
    page.add_init_script("Document.prototype.startViewTransition = undefined")
    ready(page, site)
    page.evaluate(TIME_SWITCH)
    page.locator(".theme-switch").click()
    assert page.evaluate("document.documentElement.classList.contains('theme-fade')")
    page.wait_for_function(f"{THEME} === 'light'", timeout=1000)
    assert page.evaluate("window.__t1 - window.__t0") < 200
    assert page.console_errors == []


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
    assert not p.evaluate("document.documentElement.classList.contains('theme-vt')")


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
    assert not page.evaluate(VT)


def test_switch_keyboard(page, site):
    page.goto(site("index.html"))
    page.locator(".theme-switch").focus()
    page.keyboard.press("Enter")
    page.wait_for_function(f"{THEME} === 'light'", timeout=3000)


# ---------- The knob: moon and stars by night, a rayed sun by day, stretching as it slides ----------

KNOB = """() => {
  const o = s => Number(getComputedStyle(document.querySelector('.theme-switch ' + s)).opacity);
  return {moon: o('.knob-moon'), sun: o('.knob-sun'), stars: o('.knob-moon .stars'), rays: o('.knob-sun .rays')};
}"""
STRETCH = "document.getAnimations().filter(a => (a.animationName || '').startsWith('knob-stretch')).map(a => a.animationName)"


def test_knob_shows_moon_and_stars_at_night_and_a_rayed_sun_by_day(page, site):
    ready(page, site)
    assert page.evaluate(KNOB) == {"moon": 1, "sun": 0, "stars": 1, "rays": 0}
    page.locator(".theme-switch").click()
    page.wait_for_timeout(1500)
    assert page.evaluate(KNOB) == {"moon": 0, "sun": 1, "stars": 0, "rays": 1}
    assert page.console_errors == []


def test_knob_stretches_each_way_but_not_on_load(page, site):
    ready(page, site)
    assert page.evaluate(STRETCH) == []
    for name in ("knob-stretch-day", "knob-stretch-night"):
        page.locator(".theme-switch").click()
        page.wait_for_function(f"{STRETCH}.includes('{name}')", timeout=1000)
        page.wait_for_timeout(1200)


def test_reduced_motion_knob_changes_without_stretching(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    p.locator(".theme-switch").click()
    assert p.evaluate(STRETCH) == []
    assert p.evaluate(KNOB) == {"moon": 0, "sun": 1, "stars": 0, "rays": 1}
