"""Doors: order, scroll-driven sequence + lineup, click/tap navigation, mobile stack, no-GSAP fallback."""
import pytest
from playwright.sync_api import Error as PWError

PAGES_PENDING = pytest.mark.xfail(strict=True, raises=PWError, reason="field pages land in Task 8 (ERR_FILE_NOT_FOUND)")

IDS = ["finance", "data", "audit-ai", "leadership"]
PAGES = [i + ".html" for i in IDS]


def scroll_until_lineup(page, record=None):
    page.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(400)
    for _ in range(40):
        if record is not None:
            record.append(page.evaluate("document.getElementById('doors').dataset.active"))
        if page.evaluate("document.getElementById('doors').classList.contains('lineup')"):
            return True
        page.mouse.wheel(0, 450)
        page.wait_for_timeout(220)
    return False


def test_four_doors_in_order(page, site):
    page.goto(site("index.html"))
    doors = page.locator("#doors a.door")
    assert doors.count() == 4
    assert [doors.nth(i).get_attribute("data-field") for i in range(4)] == IDS
    assert [doors.nth(i).get_attribute("href") for i in range(4)] == PAGES
    assert doors.nth(0).get_attribute("aria-label") == "Finance: open"
    assert page.locator("#doors h2").inner_text().strip() == "Magic happens behind the doors"


def test_desktop_scroll_sequence(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    seen = []
    assert scroll_until_lineup(page, seen), "never reached lineup"
    order = [s for i, s in enumerate(seen) if s and (i == 0 or seen[i - 1] != s)]
    assert order == IDS, order


@PAGES_PENDING
def test_door_click_navigates(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    assert scroll_until_lineup(page)
    page.locator('#doors a.door[data-field="data"]').click()
    page.wait_for_url("**/data.html", timeout=3000)


@PAGES_PENDING
def test_mobile_doors_stack_and_tap(mobile_page, site):
    p = mobile_page
    p.goto(site("index.html"))
    assert p.locator("#doors").evaluate("el => !!el.closest('.pin-spacer')") is False
    sums = p.locator("#doors .door-summary")
    assert sums.count() == 4
    for i in range(4):
        sums.nth(i).scroll_into_view_if_needed()
        p.wait_for_timeout(150)
        assert sums.nth(i).is_visible()
    door = p.locator('#doors a.door[data-field="finance"]')
    door.scroll_into_view_if_needed()
    door.tap()
    p.wait_for_url("**/finance.html", timeout=3000)


@pytest.mark.xfail(strict=True, reason="timeline (.year-group) lands in Task 7")
def test_no_gsap_content_visible(offline_page, site):
    p = offline_page
    p.goto(site("index.html"))
    assert not p.evaluate("document.documentElement.classList.contains('anim')")
    assert p.locator("#hero h1").is_visible()
    for sel in ["#doors a.door", "#doors .door-summary"]:
        loc = p.locator(sel)
        assert loc.count() == 4
        for i in range(4):
            assert loc.nth(i).is_visible(), sel
    assert p.evaluate("[...document.querySelectorAll('#doors a.door')].every(d => getComputedStyle(d).opacity === '1')")
    groups = p.locator("#story .year-group")
    assert groups.count() >= 1
    for i in range(groups.count()):
        assert groups.nth(i).is_visible()
