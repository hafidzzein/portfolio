"""Field pages: render from data, nav state, back links, theme carry-over, no-GSAP fallback."""
import pytest

FIELDS = [("finance", "Finance", 9), ("data", "Data", 4), ("audit-ai", "Audit & AI", 8), ("leadership", "Leadership", 5)]


@pytest.mark.parametrize("fid,label,n_items", FIELDS)
def test_each_field_page_renders(page, site, fid, label, n_items):
    page.goto(site(fid + ".html"))
    assert page.locator("main h1").inner_text().strip() == label
    assert page.locator(".project-card").count() + page.locator(".item-card").count() == n_items
    assert page.locator(".nav-links a[aria-current='page']").inner_text().strip() == label
    backs = page.locator("a.back-to-doors")
    assert backs.count() == 2
    assert backs.first.get_attribute("href") == "index.html#doors"
    assert "Back to the doors" in backs.first.inner_text()
    page.wait_for_timeout(300)
    assert page.console_errors == []


def test_data_page_sql_project(page, site):
    page.goto(site("data.html"))
    card = page.locator(".project-card", has_text="Student Mental Health Analysis")
    assert "−0.54" in card.inner_text()
    assert card.locator('a[href="https://github.com/hafidzzein/sql-datacamp-project"]').count() == 1


def test_clearaudit_placeholders_marked(page, site):
    page.goto(site("audit-ai.html"))
    card = page.locator(".project-card", has_text="ClearAudit")
    labels = [card.locator(".ph").nth(i).get_attribute("data-ph-label") for i in range(card.locator(".ph").count())]
    for want in ["ClearAudit screenshot", "ClearAudit link or repo", "ClearAudit details: problem, features, tech stack, results"]:
        assert want in labels, labels


def test_theme_carries_to_field_page(page, site):
    page.goto(site("index.html"))
    page.locator(".lamp-cord").click()
    page.wait_for_function("document.documentElement.dataset.theme === 'light'", timeout=3000)
    page.goto(site("finance.html"))
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
    assert page.locator(".lamp-cord").count() == 1


def test_field_page_no_gsap(offline_page, site):
    p = offline_page
    p.goto(site("leadership.html"))
    cards = p.locator(".item-card, .project-card")
    assert cards.count() == 5
    assert p.evaluate("[...document.querySelectorAll('.item-card, .project-card')].every(c => getComputedStyle(c).opacity === '1')")
    for i in range(cards.count()):
        cards.nth(i).scroll_into_view_if_needed()
        assert cards.nth(i).is_visible()
