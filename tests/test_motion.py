"""Display name, smooth scrolling (Lenis), layered hero and anchor glides."""

ANIM = "document.documentElement.classList.contains('anim')"
SMOOTH = "document.documentElement.classList.contains('lenis')"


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
    get = """() => ({copy: gsap.getProperty('#hero .hero-copy', 'y'), photo: gsap.getProperty('#hero .hang-drift', 'y'),
                     glyphs: gsap.getProperty('#hero .hero-glyphs', 'y'),
                     op: Number(getComputedStyle(document.querySelector('#hero .hero-copy')).opacity)})"""
    page.evaluate("PF.lenis ? PF.lenis.scrollTo(500, {immediate: true, force: true}) : scrollTo(0, 500)")
    page.wait_for_timeout(900)
    s = page.evaluate(get)
    assert s["copy"] < -30 and s["photo"] > 20 and s["glyphs"] > 10, s
    assert s["op"] < 0.8, s
    page.evaluate("PF.lenis ? PF.lenis.scrollTo(0, {immediate: true, force: true}) : scrollTo(0, 0)")
    page.wait_for_timeout(900)
    s = page.evaluate(get)
    assert abs(s["copy"]) < 2 and s["op"] > 0.98, s


def test_hero_has_no_horizontal_overflow(page, site):
    open_home(page, site)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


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
