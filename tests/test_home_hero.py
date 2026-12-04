"""Hero (rotating role card, photo placeholder), contact links, footer."""

ROLES = ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]


def test_hero_texts(page, site):
    page.goto(site("index.html"))
    assert page.locator("#hero h1").inner_text().strip() == "Hi, I'm Zein."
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
    card.hover(force=True)  # it sways on its strap until the pointer rests on it
    page.mouse.move(5, 5)
    assert card.get_attribute("aria-pressed") == "false"
    assert "sepia" in page.evaluate(FILTER)  # the source photo is already black and white, so it starts tinted
    card.hover(force=True)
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
    card.hover(force=True)
    page.wait_for_function(FILTER + " === 'grayscale(1)'", timeout=2000)  # hover previews monochrome
    card.click()
    card.click()
    page.wait_for_function(FILTER + ".includes('sepia')", timeout=2000)


def test_photo_toggle_without_gsap(offline_page, site):
    offline_page.goto(site("index.html"))
    card = offline_page.locator("#hero .photo-card")
    card.click()
    assert card.get_attribute("aria-pressed") == "true"


IG = "https://www.instagram.com/hafidzzein_/"


def test_instagram_in_hero_closing_and_footer(page, site):
    page.goto(site("index.html"))
    for sel in ["#hero a[data-social=instagram]", "#contact a[data-contact=instagram]", ".site-footer a[href='%s']" % IG]:
        a = page.locator(sel)
        assert a.count() == 1, sel
        assert a.get_attribute("href") == IG and a.get_attribute("target") == "_blank", sel


def test_nickname_is_used_up_front(page, site):
    page.goto(site("index.html"))
    assert page.locator("#contact .pass-name").text_content() == "Zein"
    assert page.locator("#about .about-text").text_content().startswith("I'm Zein, ")
    lead = page.locator("#hero .hero-lead").text_content()
    assert lead == "Accounting Student @ UNDIP", lead  # "Aspiring" is already on the line above


def test_photo_hangs_on_a_strap(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    hang = page.locator("#hero .hang")
    for part in [".strap", ".clip", ".ring", ".photo-card .slot"]:
        assert hang.locator(part).count() == 1, part
    strap = hang.locator(".strap").bounding_box()
    card = hang.locator(".photo-card").bounding_box()
    assert strap["y"] < card["y"] - 60, (strap, card)  # it comes down from above the card
    assert page.evaluate("getComputedStyle(document.querySelector('#hero .hang')).animationName") != "none"
    page.locator("#hero .photo-card").hover(force=True)
    assert "paused" in page.evaluate("getComputedStyle(document.querySelector('#hero .hang')).animationPlayState")


def test_strap_still_under_reduced_motion(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_timeout(900)
    assert reduced_page.evaluate("getComputedStyle(document.querySelector('#hero .hang')).animationName") == "none"


FLIPPED = "document.querySelector('#hero .flip').classList.contains('is-flipped')"


def test_card_back_carries_the_logo(page, site):
    page.goto(site("index.html"))
    back = page.locator("#hero .card-back")
    assert back.get_attribute("aria-hidden") == "true"
    logo = back.locator("img.card-logo")
    assert logo.get_attribute("src") == "assets/img/logo.svg"
    page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=logo.element_handle())
    assert "Zein" in back.text_content()


def test_flip_button_turns_the_card(page, site):
    page.goto(site("index.html"))
    btn = page.locator("#hero .flip-btn")
    front = page.locator("#hero .photo-card")
    btn.click()
    assert page.evaluate(FLIPPED)
    assert page.locator("#hero .card-back").get_attribute("aria-hidden") == "false"
    assert front.get_attribute("tabindex") == "-1" and front.get_attribute("aria-hidden") == "true"
    assert btn.get_attribute("aria-label") == "Show photo side"
    btn.click()
    assert not page.evaluate(FLIPPED)
    assert front.get_attribute("tabindex") is None and front.get_attribute("aria-hidden") is None
    assert front.get_attribute("aria-pressed") == "false"  # flipping never toggles monochrome


def test_dragging_sideways_flips_without_toggling_monochrome(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    page.wait_for_timeout(2800)  # let the strap settle
    box = page.locator("#hero .photo-card").bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    for dx in range(0, 181, 20):
        page.mouse.move(x - dx, y)
    page.mouse.up()
    page.wait_for_timeout(200)
    assert page.evaluate(FLIPPED)
    assert page.locator("#hero .photo-card").get_attribute("aria-pressed") == "false"
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y)
    page.mouse.up()
    assert page.evaluate(FLIPPED), "a short drag snaps back to the same side"


def test_flip_works_without_gsap(offline_page, site):
    offline_page.goto(site("index.html"))
    offline_page.locator("#hero .flip-btn").click()
    assert offline_page.evaluate(FLIPPED)


def test_logo_in_tab_icon_and_header(page, site):
    for name in ["index.html", "finance.html"]:
        page.goto(site(name))
        assert page.locator("link[rel=icon]").get_attribute("href") == "assets/img/logo.svg"
        mark = page.locator(".nav-logo img.nav-mark")
        page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=mark.element_handle())
        assert page.locator(".nav-logo").inner_text().strip() == "Zein"
