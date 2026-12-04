"""Field pages: render from data, nav state, back links, theme carry-over, no-GSAP fallback."""
import pytest

FIELDS = [("finance", "Finance", 10), ("data", "Data", 14), ("audit-ai", "Audit & AI", 13), ("leadership", "Leadership", 5)]


@pytest.mark.parametrize("fid,label,n_items", FIELDS)
def test_each_field_page_renders(page, site, fid, label, n_items):
    page.goto(site(fid + ".html"))
    assert page.locator("main h1").inner_text().strip() == label
    assert page.locator("[data-item]").count() == n_items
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
    assert card.locator('a[href="https://github.com/hafidzzein/student-mental-health-sql"]').count() == 1


def test_audit_page_has_no_unproven_project(page, site):
    page.goto(site("audit-ai.html"))
    assert page.locator(".project-card").count() == 0
    assert page.locator("main .ph").count() == 0
    assert "ClearAudit" not in page.locator("body").inner_text()


def test_sql_project_chart_loads(page, site):
    page.goto(site("data.html"))
    img = page.locator(".project-card img.monitor-img")
    img.scroll_into_view_if_needed()
    page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
    alt = img.get_attribute("alt")
    assert "−0.54" in alt and "0.41" in alt and "201" in alt


@pytest.mark.parametrize("fid,title,url", [
    ("finance", "Bloomberg Market Concepts", "https://portal.bloombergforeducation.com/certificates/7K5mju3XaqJsU9jqVf8KZgEL"),
    ("data", "Intermediate SQL", "https://www.datacamp.com/completed/statement-of-accomplishment/course/2328a1ef360749b0dbf7964e088eff20e18b97c3"),
    ("audit-ai", "Introduction to Financial Accounting", "https://www.coursera.org/account/accomplishments/verify/EOB0P9RS8HCZ"),
])
def test_certificate_cards_link_to_verification(page, site, fid, title, url):
    page.goto(site(fid + ".html"))
    card = page.locator(".item-card", has=page.locator("h3", has_text=title))
    link = card.locator("a.cred-link")
    assert link.get_attribute("href") == url
    assert link.get_attribute("target") == "_blank"
    assert link.get_attribute("aria-label") == "Verify credential: " + title
    assert page.locator(".item-card .ph").count() == 0


@pytest.mark.parametrize("fid,n_images", [("finance", 6), ("data", 13), ("audit-ai", 12)])
def test_certificate_images_load_uncropped(page, site, fid, n_images):
    page.goto(site(fid + ".html"))
    imgs = page.locator(".item-card img.item-img")
    assert imgs.count() == n_images
    for i in range(n_images):
        img = imgs.nth(i)
        img.scroll_into_view_if_needed()
        page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
        assert img.evaluate("el => getComputedStyle(el).objectFit") == "contain"


# Opens the dialog while the opener does not hold focus, so only openDetail itself can send focus there.
OPEN_DETAIL = """() => {
  const item = PF.lib.fieldById(PORTFOLIO, 'audit-ai').items.find(i => i.kind === 'cert');
  const opener = document.createElement('button');
  opener.id = 'opener';
  opener.textContent = 'open';
  document.getElementById('field').prepend(opener);
  document.activeElement.blur();
  PF.rooms.openDetail(item, opener);
}"""


@pytest.mark.parametrize("how", ["escape", "button", "outside"])
def test_detail_dialog_closes_and_returns_focus(page, site, how):
    page.goto(site("audit-ai.html"))
    page.evaluate(OPEN_DETAIL)
    dlg = page.locator("dialog.room-detail[open]")
    assert dlg.count() == 1
    dlg.locator("h3").click()  # a click inside the dialog keeps it open
    box = dlg.bounding_box()
    page.mouse.click(box["x"] + 4, box["y"] + box["height"] / 2)
    assert dlg.count() == 1
    assert box["width"] <= 720
    assert dlg.locator("img.item-img").evaluate("el => getComputedStyle(el).objectFit") == "contain"
    if how == "escape":
        page.keyboard.press("Escape")
    elif how == "button":
        dlg.locator("button.detail-close").click()
    else:
        page.mouse.click(5, 5)
    page.wait_for_function("document.activeElement && document.activeElement.id === 'opener'")
    assert dlg.count() == 0
    assert page.console_errors == []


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
