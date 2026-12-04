"""Hero (rotating role card, photo placeholder), contact links, footer."""

ROLES = ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]


def test_hero_texts(page, site):
    page.goto(site("index.html"))
    assert page.locator("#hero h1").inner_text().strip() == "Ahmad Hafidz Zein"
    assert page.locator("#hero .hero-role").inner_text().strip().startswith("Aspiring")
    assert page.locator(".role-card").inner_text().strip() in ROLES
    assert page.locator("#hero a.btn-gold").get_attribute("href") == "#contact"
    assert page.locator("#hero a.btn-ghost").get_attribute("href") == "#doors"


def test_role_card_cycles(page, site):
    page.goto(site("index.html"))
    first = page.locator(".role-card").inner_text().strip()
    page.wait_for_function(
        "t => document.querySelector('.role-card').textContent.trim() !== t", arg=first, timeout=6000)


def test_hero_photo_loads(page, site):
    page.goto(site("index.html"))
    img = page.locator("#hero img.hero-photo")
    assert img.count() == 1
    page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
    assert img.get_attribute("alt") == "Portrait of Ahmad Hafidz Zein"
    assert page.locator("#hero .ph").count() == 0


def test_contact_links(page, site):
    page.goto(site("index.html"))
    assert " ".join(page.locator("#contact h2").inner_text().split()) == "Let's build something together."
    assert page.locator('#contact a[data-contact="pass"]').get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    assert "Accounting @ UNDIP" in page.locator("#contact .pass-card").text_content()
    assert page.locator('#contact a[data-contact="linkedin"]').get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    assert page.locator('#contact a[data-contact="github"]').get_attribute("href") == "https://github.com/hafidzzein"
    assert page.locator('#contact [data-contact="email"]').count() == 0
    assert page.locator('#contact a[href^="mailto:"]').count() == 0
    assert page.locator("#contact .ph").count() == 0
    assert "+62" not in page.content()


def test_no_cv_button_while_placeholder(page, site):
    page.goto(site("index.html"))
    assert page.locator("[data-cv]").count() == 0


def test_footer(page, site):
    page.goto(site("index.html"))
    assert "© 2026 Ahmad Hafidz Zein" in page.locator(".site-footer").inner_text()
    assert page.locator('.site-footer a[href="https://www.linkedin.com/in/hafidzzeinn"]').count() == 1


def test_hero_socials(page, site):
    page.goto(site("index.html"))
    for name, url in [("linkedin", "https://www.linkedin.com/in/hafidzzeinn"), ("github", "https://github.com/hafidzzein")]:
        a = page.locator("#hero a[data-social=%s]" % name)
        assert a.get_attribute("href") == url and a.get_attribute("target") == "_blank"


FILTER = "getComputedStyle(document.querySelector('#hero img.hero-photo')).filter"


def test_photo_toggles_monochrome(page, site):
    page.goto(site("index.html"))
    card = page.locator("#hero .photo-card")
    assert card.get_attribute("aria-pressed") == "false"
    assert "sepia" in page.evaluate(FILTER)  # the source photo is already black and white, so it starts tinted
    card.click()
    assert card.get_attribute("aria-pressed") == "true"
    assert "is-mono" in card.get_attribute("class")
    page.wait_for_function(FILTER + " === 'grayscale(1)'", timeout=2000)
    assert card.locator(".tag-bottom").inner_text().strip().lower() == "monochrome · click for color"
    card.press("Enter")
    assert card.get_attribute("aria-pressed") == "false"
    assert card.get_attribute("aria-label") == "Show photo in monochrome"
    card.press("Space")
    assert card.get_attribute("aria-pressed") == "true"
    assert card.get_attribute("aria-label") == "Show photo in color"


def test_click_back_to_color_shows_color_while_still_hovered(page, site):
    page.goto(site("index.html"))
    card = page.locator("#hero .photo-card")
    card.hover()
    page.wait_for_function(FILTER + " === 'grayscale(1)'", timeout=2000)  # hover previews monochrome
    card.click()
    card.click()
    page.wait_for_function(FILTER + ".includes('sepia')", timeout=2000)


def test_photo_toggle_without_gsap(offline_page, site):
    offline_page.goto(site("index.html"))
    card = offline_page.locator("#hero .photo-card")
    card.click()
    assert card.get_attribute("aria-pressed") == "true"
