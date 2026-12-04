"""Rooms on the home page: expanding columns on desktop, stacked cards elsewhere, enter on click/tap."""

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


def test_mobile_stack_and_tap(mobile_page, site):
    p = mobile_page
    p.goto(site("index.html"))
    p.wait_for_timeout(900)
    assert p.locator(".pin-spacer").count() == 0
    bodies = p.locator("#doors .col-body")
    for i in range(4):
        bodies.nth(i).scroll_into_view_if_needed()
        p.wait_for_timeout(700)
        assert bodies.nth(i).is_visible()
        assert bodies.nth(i).evaluate("e => getComputedStyle(e).opacity") == "1"
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    col = p.locator(COL % "finance")
    col.scroll_into_view_if_needed()
    col.tap()
    p.wait_for_url("**/finance.html", timeout=3000)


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
