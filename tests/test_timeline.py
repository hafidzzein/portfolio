"""Timeline "How I got here": grouping, scroll-linked year, no-anim fallback."""


def test_year_groups_order(page, site):
    page.goto(site("index.html"))
    assert page.locator("#story h2").inner_text().strip() == "How I got here."
    assert "my story" in page.locator("#story .sec-label").inner_text().lower()
    groups = page.locator("#story .year-group")
    years = [groups.nth(i).get_attribute("data-year") for i in range(groups.count())]
    assert years == ["2026", "2025", "2024"]
    assert "Universitas Diponegoro" in page.locator('#story .year-group[data-year="2024"]').inner_text()
    assert page.locator("#story .story-item").count() == 18


def test_story_year_updates_on_scroll(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    page.evaluate("document.querySelector('#story .year-group[data-year=\"2025\"]').scrollIntoView({block: 'center'})")
    page.wait_for_function("document.querySelector('.story-year').textContent.trim() === '2025'", timeout=2000)


def test_timeline_no_anim_shows_headings(reduced_page, site):
    p = reduced_page
    p.goto(site("index.html"))
    assert not p.locator(".story-year").is_visible()
    heads = p.locator("#story .year-group .group-year")
    assert heads.count() == 3
    for i in range(3):
        heads.nth(i).scroll_into_view_if_needed()
        assert heads.nth(i).is_visible()
