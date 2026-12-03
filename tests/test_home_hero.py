"""Hero (rotating role card, photo placeholder), contact links, footer."""

ROLES = ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]


def test_hero_texts(page, site):
    page.goto(site("index.html"))
    assert page.locator("#hero h1").inner_text().strip() == "Hi, I'm Hafidz."
    assert page.locator(".role-card").inner_text().strip() in ROLES
    assert page.locator("#hero a.btn-gold").get_attribute("href") == "#contact"
    assert page.locator("#hero a.btn-ghost").get_attribute("href") == "#doors"


def test_role_card_cycles(page, site):
    page.goto(site("index.html"))
    first = page.locator(".role-card").inner_text().strip()
    page.wait_for_function(
        "t => document.querySelector('.role-card').textContent.trim() !== t", arg=first, timeout=6000)


def test_hero_photo_placeholder(page, site):
    page.goto(site("index.html"))
    ph = page.locator("#hero .ph[data-ph-label]")
    assert ph.count() == 1
    assert ph.get_attribute("data-ph-label") == "Your photo (no background)"


def test_contact_links(page, site):
    page.goto(site("index.html"))
    assert page.locator("#contact h2").inner_text().strip() == "Got a project? Let's talk."
    assert page.locator('#contact a[data-contact="linkedin"]').get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    assert page.locator('#contact a[data-contact="github"]').get_attribute("href") == "https://github.com/hafidzzein"
    assert page.locator('#contact .ph[data-contact="email"]').count() == 1
    assert "+62" not in page.content()


def test_no_cv_button_while_placeholder(page, site):
    page.goto(site("index.html"))
    assert page.locator("[data-cv]").count() == 0


def test_footer(page, site):
    page.goto(site("index.html"))
    assert "© 2026 Ahmad Hafidz Zein" in page.locator(".site-footer").inner_text()
