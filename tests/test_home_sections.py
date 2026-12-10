"""Home sections between the hero and the story."""


def test_stats_match_data(page, site):
    page.goto(site("index.html"))
    page.wait_for_timeout(900)
    page.evaluate("document.getElementById('stats').scrollIntoView({block: 'center'})")
    page.wait_for_timeout(2200)
    assert page.locator("#stats .stat-num").all_inner_texts() == ["32", "4", "9", "4"]
    assert [t.lower() for t in page.locator("#stats .stat-label").all_inner_texts()] == [
        "certificates", "bloomberg certifications", "roles & committees", "fields of work"]


def test_about_copy(page, site):
    page.goto(site("index.html"))
    assert " ".join(page.locator("#about h2").inner_text().split()) == "Turning numbers into clear decisions"
    assert page.locator("#about a[data-about-linkedin]").get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    assert "Universitas Diponegoro" in page.locator("#about .about-text").inner_text()


import pytest


def _marquee_fits(p, site):
    p.goto(site("index.html"))
    p.wait_for_timeout(900)
    p.locator("#contact .marquee").scroll_into_view_if_needed()
    assert "ANALYZING THE FUTURE" in p.locator("#contact .marquee").text_content()
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_marquee_no_overflow_desktop(page, site):
    _marquee_fits(page, site)


def test_marquee_no_overflow_mobile(mobile_page, site):
    _marquee_fits(mobile_page, site)


@pytest.mark.parametrize("width,biggest", [(1440, 64), (390, 30)])
def test_marquee_type_stays_modest(page, site, width, biggest):
    page.set_viewport_size({"width": width, "height": 800})
    page.goto(site("index.html"))
    page.locator("#contact .marquee-track").wait_for(state="attached")
    size = page.evaluate("parseFloat(getComputedStyle(document.querySelector('.marquee-track')).fontSize)")
    assert size <= biggest, size
    # one half of the track still covers a very wide screen, so the loop shows no gap
    page.set_viewport_size({"width": 2560, "height": 1200})
    assert page.evaluate("document.querySelector('.marquee-track').scrollWidth / 2") >= 2560


def test_marquee_still_under_reduced_motion(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_timeout(900)
    assert reduced_page.evaluate("getComputedStyle(document.querySelector('.marquee-track')).animationName") == "none"
