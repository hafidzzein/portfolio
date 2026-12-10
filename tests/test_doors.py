"""Rooms on the home page: expanding columns on desktop and tablets, a card carousel on phones."""

IDS = ["finance", "data", "audit-ai", "leadership"]
PAGES = [i + ".html" for i in IDS]
ANIM = "document.documentElement.classList.contains('anim')"
COL = '#doors a.room-col[data-field="%s"]'


def open_rooms(page, site):
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(1300)


def is_open(page, field):
    return "is-open" in page.locator(COL % field).get_attribute("class")


def test_four_rooms_in_order(page, site):
    page.goto(site("index.html"))
    cols = page.locator("#doors a.room-col")
    assert cols.count() == 4
    assert [cols.nth(i).get_attribute("data-field") for i in range(4)] == IDS
    assert [cols.nth(i).get_attribute("href") for i in range(4)] == PAGES
    assert cols.nth(0).get_attribute("aria-label") == "Finance: enter room"
    assert " ".join(page.locator("#doors h2").inner_text().split()) == "Pick a room"


def test_hover_and_focus_open_a_column(page, site):
    open_rooms(page, site)
    assert is_open(page, "finance")
    page.locator(COL % "data").hover()
    assert is_open(page, "data") and not is_open(page, "finance")
    page.locator(COL % "leadership").focus()
    assert is_open(page, "leadership") and not is_open(page, "data")
    page.wait_for_timeout(800)
    wide = page.locator(COL % "leadership").bounding_box()["width"]
    narrow = page.locator(COL % "data").bounding_box()["width"]
    assert wide > 2 * narrow, (wide, narrow)


def test_column_click_navigates_and_back_is_clean(page, site):
    open_rooms(page, site)
    page.evaluate("PF.navigate = h => { window.__nav = h; }")
    page.locator(COL % "data").click()
    page.wait_for_function("window.__nav === 'data.html'", timeout=3000)
    assert page.locator(".room-veil").count() == 1
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))")
    page.wait_for_timeout(100)
    assert page.locator(".room-veil").count() == 0
    assert page.locator(".room-col.zooming").count() == 0
    assert not page.evaluate("document.body.classList.contains('leaving')")
    t = page.evaluate("getComputedStyle(document.querySelector('%s')).transform" % '#doors a.room-col[data-field="data"]')
    assert t in ("none", "matrix(1, 0, 0, 1, 0, 0)"), t
    assert not page.evaluate("!!(PF.lenis && PF.lenis.isStopped)")


def test_previews_follow_data(page, site):
    open_rooms(page, site)
    imgs = page.locator(COL % "finance" + " .col-preview img")
    assert imgs.count() == 3
    page.wait_for_function("[...document.querySelectorAll('[data-field=finance] .col-preview img')].every(i => i.naturalWidth > 0)")
    assert page.locator(COL % "leadership" + " .col-preview img").count() == 0
    assert page.locator(COL % "leadership" + " .col-preview li").count() == 3


def test_counts_text(page, site):
    page.goto(site("index.html"))
    assert page.locator(COL % "finance" + " .col-counts").text_content() == "6 certificates · 4 roles"
    assert page.locator(COL % "leadership" + " .col-counts").text_content() == "5 roles"


def compact(p, site, wait=900):
    p.goto(site("index.html"))
    p.wait_for_timeout(wait)
    p.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    p.wait_for_timeout(1300)


def boxes(p):
    return [p.locator(COL % f).bounding_box() for f in IDS]


def only_open(p, field):
    for f in IDS:
        assert is_open(p, f) == (f == field), f
        assert p.locator(COL % f + " .col-body").is_visible() == (f == field), f


def offsets(p):
    return [p.locator(COL % f).get_attribute("data-offset") for f in IDS]


def tap_side(p, field, side):
    """Tap the part of a side card that peeks out from behind the front card."""
    b = p.locator(COL % field).bounding_box()
    x = b["x"] + 12 if side < 0 else b["x"] + b["width"] - 12
    p.touchscreen.tap(x, b["y"] + b["height"] / 2)


def test_phone_rooms_are_a_card_carousel(mobile_page, site):
    p = mobile_page
    compact(p, site)
    assert "carousel" in p.locator("#doors .room-cols").get_attribute("class")
    only_open(p, "finance")
    assert offsets(p) == ["0", "1", "far", "-1"]  # neighbours on both sides, wrapping around
    front, right, left = (p.locator(COL % f).bounding_box() for f in ("finance", "data", "leadership"))
    assert right["width"] < front["width"] and left["width"] < front["width"]
    assert right["x"] + right["width"] > front["x"] + front["width"] and left["x"] < front["x"]
    assert p.locator(COL % "audit-ai").evaluate("e => getComputedStyle(e).opacity") == "0"
    assert p.locator("#doors .room-nav").is_visible()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_phone_carousel_buttons_and_swipe(mobile_page, site):
    p = mobile_page
    compact(p, site)
    p.locator("#doors .room-next").tap()
    only_open(p, "data")
    p.locator("#doors .room-prev").tap()
    p.locator("#doors .room-prev").tap()
    only_open(p, "leadership")
    b = p.locator("#doors .room-cols").bounding_box()
    y = b["y"] + b["height"] / 2
    p.evaluate("""([x0, x1, y]) => {
      const row = document.querySelector('#doors .room-cols');
      const ev = (type, x) => row.dispatchEvent(new PointerEvent(type, {clientX: x, clientY: y, bubbles: true, pointerType: 'touch'}));
      ev('pointerdown', x0); ev('pointerup', x1);
    }""", [b["x"] + b["width"] * 0.8, b["x"] + b["width"] * 0.2, y])
    only_open(p, "finance")  # swiped left: the next room, wrapping around
    assert p.url.endswith("index.html")


def test_phone_first_tap_opens_second_enters(mobile_page, site):
    p = mobile_page
    compact(p, site)
    tap_side(p, "data", 1)
    p.wait_for_timeout(900)
    assert p.url.endswith("index.html")
    only_open(p, "data")
    p.locator(COL % "data" + " .col-enter").tap()
    p.wait_for_url("**/data.html", timeout=4000)


def _columns(p, site):
    compact(p, site)
    only_open(p, "finance")
    b = boxes(p)
    assert all(abs(x["y"] - b[0]["y"]) < 6 for x in b), b  # side by side
    assert b[0]["width"] > 2.5 * b[1]["width"], b
    p.locator(COL % "audit-ai").tap()
    p.wait_for_timeout(900)
    assert p.url.endswith("index.html")
    only_open(p, "audit-ai")
    assert p.locator(COL % "audit-ai").bounding_box()["width"] > 2.5 * p.locator(COL % "data").bounding_box()["width"]
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.locator(COL % "audit-ai").tap()
    p.wait_for_url("**/audit-ai.html", timeout=4000)


def test_tablet_upright_columns(_browser, site):
    ctx = _browser.new_context(viewport={"width": 768, "height": 1024}, has_touch=True, is_mobile=True)
    ctx.add_init_script("window.PF_NO_LINKEDIN = true")
    try:
        _columns(ctx.new_page(), site)
    finally:
        ctx.close()


def test_tablet_sideways_columns(_browser, site):
    ctx = _browser.new_context(viewport={"width": 1180, "height": 820}, has_touch=True, is_mobile=True)
    ctx.add_init_script("window.PF_NO_LINKEDIN = true")
    try:
        _columns(ctx.new_page(), site)
    finally:
        ctx.close()


def test_compact_rooms_from_the_keyboard(page, site):
    page.set_viewport_size({"width": 600, "height": 900})
    compact(page, site)
    page.evaluate("PF.navigate = h => { window.__nav = h; }")
    page.locator(COL % "leadership").focus()
    page.wait_for_timeout(600)
    only_open(page, "leadership")
    page.keyboard.press("Enter")
    page.wait_for_function("window.__nav === 'leadership.html'", timeout=3000)


def test_phone_accordion_without_gsap(_browser, site):
    ctx = _browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    ctx.route("**/cdn.jsdelivr.net/**", lambda route: route.abort())
    ctx.add_init_script("window.PF_NO_LINKEDIN = true")
    try:
        p = ctx.new_page()
        compact(p, site, 1500)
        only_open(p, "finance")
        tap_side(p, "data", 1)
        p.wait_for_timeout(500)
        only_open(p, "data")
        p.locator(COL % "data").tap()
        p.wait_for_url("**/data.html", timeout=4000)
    finally:
        ctx.close()


def test_rotating_the_screen_back_to_desktop_drops_the_accordion(page, site):
    page.set_viewport_size({"width": 600, "height": 900})
    compact(page, site)
    assert "carousel" in page.locator("#doors .room-cols").get_attribute("class")
    page.set_viewport_size({"width": 800, "height": 900})
    page.wait_for_timeout(500)
    cls = page.locator("#doors .room-cols").get_attribute("class")
    assert "compact" in cls and "carousel" not in cls
    page.set_viewport_size({"width": 1440, "height": 900})
    page.wait_for_timeout(500)
    cls = page.locator("#doors .room-cols").get_attribute("class")
    assert "compact" not in cls and "carousel" not in cls


def test_no_gsap_everything_visible(offline_page, site):
    p = offline_page
    p.goto(site("index.html"))
    p.wait_for_timeout(1000)
    assert not p.evaluate(ANIM)
    assert p.locator("#hero h1").is_visible()
    for sel in ["#doors a.room-col", "#doors .col-body"]:
        loc = p.locator(sel)
        assert loc.count() == 4
        for i in range(4):
            assert loc.nth(i).is_visible(), sel
            assert loc.nth(i).evaluate("e => getComputedStyle(e).opacity") == "1", sel
    assert p.locator("#stats .stat-num").all_inner_texts() == ["32", "4", "9", "4"]
    groups = p.locator("#story .year-group")
    assert groups.count() >= 1
    for i in range(groups.count()):
        assert groups.nth(i).is_visible()


def test_double_click_leaves_one_veil_to_clean(page, site):
    """Self-review: a second click during the transition must not stack a veil that Back cannot remove."""
    open_rooms(page, site)
    page.evaluate("PF.navigate = h => { window.__nav = h; }")
    page.evaluate("const c = document.querySelector('#doors a.room-col'); c.click(); c.click();")
    assert page.locator(".room-veil").count() == 1
    page.wait_for_function("window.__nav === 'finance.html'", timeout=3000)
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))")
    page.wait_for_timeout(100)
    assert page.locator(".room-veil").count() == 0
