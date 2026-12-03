"""Display name, smooth scrolling (Lenis), layered hero and 3D doors."""

ANIM = "document.documentElement.classList.contains('anim')"
SMOOTH = "document.documentElement.classList.contains('lenis')"
LEAF = "#doors a.door[data-field=\"%s\"] .door-leaf"
ROT = "sel => Number(window.gsap.getProperty(document.querySelector(sel), 'rotationY'))"


def scroll_pin_to(page, time):
    """Scroll so the pinned doors timeline sits at `time` (timeline units)."""
    page.evaluate("""t => {
      const st = ScrollTrigger.getAll().find(s => s.pin);
      const y = st.start + (t / st.animation.duration()) * (st.end - st.start);
      window.PF.lenis ? window.PF.lenis.scrollTo(y, {immediate: true, force: true}) : window.scrollTo(0, y);
    }""", time)
    page.wait_for_timeout(1300)


def open_home(page, site):
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)


def test_display_name_is_zein(page, site):
    page.goto(site("index.html"))
    assert page.locator("#hero h1").inner_text().strip() == "Hi, I'm Zein."
    assert page.locator(".nav-logo").inner_text().strip() == "Zein"
    page.goto(site("finance.html"))
    assert page.locator(".nav-logo").inner_text().strip() == "Zein"


def test_desktop_wheel_scroll_glides(page, site):
    open_home(page, site)
    page.wait_for_function(SMOOTH)
    page.evaluate("""() => { window.__ys = []; const t0 = performance.now();
      (function f() { window.__ys.push(Math.round(scrollY)); if (performance.now() - t0 < 1500) requestAnimationFrame(f); })(); }""")
    page.mouse.move(700, 500)
    page.mouse.wheel(0, 600)
    page.wait_for_timeout(1600)
    ys = page.evaluate("window.__ys")
    steps = sorted(set(y for y in ys if 0 < y < 590))
    assert len(steps) >= 8, steps  # many in-between positions, not one jump
    assert ys[-1] >= 580, ys[-1]


def test_anchor_link_lands_on_doors(page, site):
    open_home(page, site)
    page.wait_for_function(SMOOTH)
    page.locator("#hero a.btn-ghost").click()
    page.wait_for_function(
        "(() => { const t = document.getElementById('doors').getBoundingClientRect().top; return t > -5 && t < 90; })()",
        timeout=4000)


def test_no_smooth_scroll_for_reduced_motion(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_timeout(1200)
    assert not reduced_page.evaluate(SMOOTH)


def test_no_smooth_scroll_on_touch(mobile_page, site):
    mobile_page.goto(site("index.html"))
    mobile_page.wait_for_timeout(1200)
    assert not mobile_page.evaluate(SMOOTH)


def test_hero_layers_separate_on_scroll(page, site):
    open_home(page, site)
    page.wait_for_timeout(1300)  # entrance animation
    get = """() => ({copy: gsap.getProperty('#hero .hero-copy', 'y'), photo: gsap.getProperty('#hero .hero-photo', 'y'),
                     mark: gsap.getProperty('#hero .hero-mark', 'x'),
                     op: Number(getComputedStyle(document.querySelector('#hero .hero-copy')).opacity)})"""
    page.evaluate("PF.lenis ? PF.lenis.scrollTo(500, {immediate: true, force: true}) : scrollTo(0, 500)")
    page.wait_for_timeout(900)
    s = page.evaluate(get)
    assert s["copy"] < -30 and s["photo"] > 20 and s["mark"] < -30, s
    assert s["op"] < 0.8, s
    page.evaluate("PF.lenis ? PF.lenis.scrollTo(0, {immediate: true, force: true}) : scrollTo(0, 0)")
    page.wait_for_timeout(900)
    s = page.evaluate(get)
    assert abs(s["copy"]) < 2 and s["op"] > 0.98, s


def test_hero_has_no_horizontal_overflow(page, site):
    open_home(page, site)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_doors_have_depth(page, site):
    page.goto(site("index.html"))
    assert page.locator("#doors a.door .door-room").count() == 4
    assert page.locator("#doors a.door .door-leaf > .door-panel").count() == 4
    assert page.evaluate("getComputedStyle(document.querySelector('#doors a.door')).perspective") != "none"


def test_door_swings_open_between_rooms(page, site):
    open_home(page, site)
    scroll_pin_to(page, 0.0)
    assert abs(page.evaluate(ROT, LEAF % "finance")) < 3
    scroll_pin_to(page, 0.65)
    assert page.evaluate(ROT, LEAF % "finance") < -30


def test_doors_closed_again_in_lineup(page, site):
    open_home(page, site)
    scroll_pin_to(page, 5.2)
    for f in ["finance", "data", "audit-ai", "leadership"]:
        assert abs(page.evaluate(ROT, LEAF % f)) < 3, f


def test_door_click_opens_then_navigates(page, site):
    open_home(page, site)
    page.evaluate("PF.navigate = h => { window.__nav = h; }")
    scroll_pin_to(page, 0.0)
    page.locator('#doors a.door[data-field="finance"]').click()
    page.wait_for_function("window.__nav === 'finance.html'", timeout=3000)
    assert page.evaluate(ROT, LEAF % "finance") < -60
    assert page.locator(".door-veil").count() == 1
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))")
    page.wait_for_timeout(100)
    assert abs(page.evaluate(ROT, LEAF % "finance")) < 3
    assert not page.evaluate("!!(PF.lenis && PF.lenis.isStopped)")


def test_refresh_mid_page_keeps_pin_position(page, site):
    """Resize / back-forward cache refresh while scrolled must not move the pinned doors."""
    open_home(page, site)
    page.wait_for_function(SMOOTH)
    scroll_pin_to(page, 0.0)
    start = "ScrollTrigger.getAll().find(s => s.pin).start"
    before = page.evaluate(start)
    page.evaluate("ScrollTrigger.refresh()")
    page.wait_for_timeout(300)
    assert abs(page.evaluate(start) - before) < 5, (before, page.evaluate(start))


SAMPLE = """() => { window.__ys = []; const t0 = performance.now();
  (function f() { window.__ys.push(Math.round(scrollY)); if (performance.now() - t0 < 2000) requestAnimationFrame(f); })(); }"""


def glide_to_doors(page, site, tap=False):
    open_home(page, site)
    page.wait_for_timeout(900)
    page.evaluate(SAMPLE)
    link = page.locator("#hero a.btn-ghost")
    link.tap() if tap else link.click()
    page.wait_for_timeout(2100)
    ys = page.evaluate("window.__ys")
    top = page.evaluate("document.getElementById('doors').getBoundingClientRect().top")
    return ys, top


def test_anchor_click_glides_on_desktop(page, site):
    ys, top = glide_to_doors(page, site)
    assert len({y for y in ys if 0 < y < ys[-1] - 5}) >= 8, ys
    assert -5 < top < 90, top


def test_anchor_tap_glides_on_touch(mobile_page, site):
    ys, top = glide_to_doors(mobile_page, site, tap=True)
    assert len({y for y in ys if 0 < y < ys[-1] - 5}) >= 8, ys
    assert -5 < top < 90, top
