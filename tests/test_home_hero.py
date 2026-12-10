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


STATE = "PF.lanyard.state()"
TRANSFORM = "getComputedStyle(document.querySelector('#hero .hang')).transform"


def test_photo_hangs_on_a_strap(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.querySelector('#hero .strap-rope path').getAttribute('d')")
    hang = page.locator("#hero .hang")
    for part in [".clip", ".ring", ".photo-card .slot"]:
        assert hang.locator(part).count() == 1, part
    assert page.locator("#hero .strap-rope").count() == 1 and page.locator("#hero .strap").count() == 0
    strap = page.locator("#hero .strap-rope path").first.bounding_box()
    card = hang.locator(".photo-card").bounding_box()
    assert strap["y"] < card["y"] - 60, (strap, card)  # it comes down from above the card
    assert strap["width"] >= 20, strap                  # a strap, not a thread
    assert page.console_errors == []


def test_strap_keeps_swinging_under_the_pointer(page, site):
    page.goto(site("index.html"))
    page.wait_for_timeout(1200)
    x, y = centre(page)
    page.mouse.move(x, y)
    seen = set()
    for _ in range(5):
        seen.add(page.evaluate(TRANSFORM))
        page.wait_for_timeout(250)
    assert len(seen) >= 4, seen


def test_strap_still_under_reduced_motion(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_timeout(900)
    assert reduced_page.evaluate("getComputedStyle(document.querySelector('#hero .hang')).animationName") == "none"
    assert reduced_page.locator("#hero .strap-rope").count() == 0
    assert reduced_page.locator("#hero .hang .strap").count() == 1
    assert reduced_page.evaluate(TRANSFORM) == "none"


def test_pulling_the_card_stretches_the_strap_and_it_springs_back(page, site):
    page.goto(site("index.html"))
    page.wait_for_timeout(2500)
    x, y = centre(page)
    page.mouse.move(x, y)
    page.mouse.down()
    for i in range(1, 11):
        page.mouse.move(x - 18 * i, y + 16 * i)
        page.wait_for_timeout(16)
    s = page.evaluate(STATE)
    assert s["x"] < -120 and s["y"] > 120, s           # the card followed the hand down and to the left
    assert s["phi"] > 0.15, s                          # and turned to hang along the strap
    rope = page.locator("#hero .strap-rope path").first.bounding_box()
    assert rope["height"] > 380, rope                  # the strap stretched with it
    assert page.locator("#hero .flip").evaluate("e => e.classList.contains('pulling')")
    page.mouse.up()
    assert not page.evaluate(FLIPPED), "letting go of a pull is not a tap"
    page.wait_for_timeout(250)
    moving = page.evaluate(STATE)
    assert ((moving["x"] - s["x"]) ** 2 + (moving["y"] - s["y"]) ** 2) ** 0.5 > 40, (s, moving)  # it flies back, not snaps
    assert abs(moving["x"]) > 20 or abs(moving["y"] - 72) > 20, moving  # and is still on its way
    page.wait_for_timeout(5000)
    rest = page.evaluate(STATE)
    assert abs(rest["x"]) < 40 and abs(rest["y"] - 72) < 25, rest  # settled, with only a faint sway left
    assert page.console_errors == []


def test_the_strap_only_gives_so_far(page, site):
    page.goto(site("index.html"))
    page.wait_for_timeout(2500)
    x, y = centre(page)
    page.mouse.move(x, y)
    page.mouse.down()
    for i in range(1, 16):
        page.mouse.move(x, y + 60 * i)
        page.wait_for_timeout(16)
    s = page.evaluate(STATE)
    assert ((s["x"]) ** 2 + (s["y"] + 320) ** 2) ** 0.5 <= 392 * 1.3 + 1, s
    page.mouse.up()


FLIPPED = "document.querySelector('#hero .flip').classList.contains('is-flipped')"


def test_card_back_carries_the_logo(page, site):
    page.goto(site("index.html"))
    back = page.locator("#hero .card-back")
    assert back.get_attribute("aria-hidden") == "true"
    logo = back.locator("img.card-logo")
    assert logo.get_attribute("src") == "assets/img/logo.svg"
    page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=logo.element_handle())
    assert "Zein" in back.text_content()


def centre(page):
    box = page.locator("#hero .flip").bounding_box()
    return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2


def ready(page, site):
    page.goto(site("index.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    page.wait_for_timeout(1200)  # entrance; the first automatic flip is still a few seconds away


def test_card_flips_by_itself(page, site):
    ready(page, site)
    assert not page.evaluate(FLIPPED)
    page.wait_for_function(FLIPPED, timeout=6000)
    page.wait_for_function("!(%s)" % FLIPPED, timeout=7000)


def test_no_automatic_flip_under_reduced_motion(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_timeout(6500)
    assert not reduced_page.evaluate(FLIPPED)


def test_a_tiny_wobble_is_still_a_tap(page, site):
    ready(page, site)
    x, y = centre(page)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 3, y + 2)
    page.mouse.up()
    assert page.evaluate(FLIPPED)


def test_sideways_scroll_flips_once_per_gesture(page, site):
    ready(page, site)
    x, y = centre(page)
    page.mouse.move(x, y)
    for _ in range(6):
        page.mouse.wheel(30, 0)
        page.wait_for_timeout(30)
    assert page.evaluate(FLIPPED)
    assert page.evaluate("scrollX") == 0


def test_vertical_scroll_over_the_card_still_scrolls(page, site):
    ready(page, site)
    x, y = centre(page)
    page.mouse.move(x, y)
    page.mouse.wheel(0, 500)
    page.wait_for_function("scrollY > 200", timeout=3000)


def test_enter_and_click_flip_the_card(page, site):
    ready(page, site)
    card = page.locator("#hero .flip")
    assert card.get_attribute("role") == "button" and card.get_attribute("tabindex") == "0"
    card.press("Enter")
    assert page.evaluate(FLIPPED)
    assert card.get_attribute("aria-label") == "Flip card to the photo side"
    card.press("Space")
    assert not page.evaluate(FLIPPED)
    assert page.evaluate("scrollY") == 0
    x, y = centre(page)
    page.mouse.click(x, y)
    assert page.evaluate(FLIPPED)


def test_photo_keeps_its_original_colours(page, site):
    page.goto(site("index.html"))
    x, y = centre(page)
    page.mouse.move(x, y)
    assert page.evaluate("getComputedStyle(document.querySelector('#hero img.hero-photo')).filter") == "none"
    assert page.locator("#hero .flip-btn").count() == 0
    assert "monochrome" not in page.locator("#hero").inner_text().lower()


def test_flip_works_without_gsap(offline_page, site):
    offline_page.goto(site("index.html"))
    offline_page.locator("#hero .flip").press("Enter")
    assert offline_page.evaluate(FLIPPED)


def test_logo_in_tab_icon_and_header(page, site):
    for name in ["index.html", "finance.html"]:
        page.goto(site(name))
        assert page.locator("link[rel=icon]").get_attribute("href") == "assets/img/logo.svg"
        mark = page.locator(".nav-logo img.nav-mark")
        page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=mark.element_handle())
        assert page.locator(".nav-logo").inner_text().strip() == "Zein"
