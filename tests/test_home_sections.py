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
