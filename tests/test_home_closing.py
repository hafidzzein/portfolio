"""Falling stars in My story, the tear-off pass and the collaboration form."""

DIALOG = "dialog.collab"
STUB = "#contact .pass-stub"


def ready(page, site, wait=900):
    page.goto(site("index.html"))
    page.wait_for_timeout(wait)


def to_pass(page, wait=1600):
    page.evaluate("document.querySelector('#contact .ticket').scrollIntoView({block: 'center'})")
    page.wait_for_timeout(wait)


def record_open(page):
    page.add_init_script("""window.__opened = []; window.__copied = null;
        window.open = (u) => { window.__opened.push(u); return null; };
        Object.defineProperty(navigator, 'clipboard', {value: {writeText: (t) => { window.__copied = t; return Promise.resolve(); }}});""")


def test_stars_fall_in_my_story(page, site):
    ready(page, site)
    page.evaluate("document.getElementById('story').scrollIntoView()")
    page.wait_for_timeout(500)
    rain = page.locator("#story .rain")
    assert rain.get_attribute("aria-hidden") == "true"
    assert page.locator("#story .rain i").count() >= 20
    y = "document.querySelector('#story .rain i').getBoundingClientRect().top"
    a = page.evaluate(y)
    page.wait_for_timeout(300)
    assert page.evaluate(y) != a
    assert page.evaluate("getComputedStyle(document.querySelector('#story .rain')).pointerEvents") == "none"
    assert page.evaluate("getComputedStyle(document.querySelector('#story .story-side')).position") == "sticky"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_stars_still_under_reduced_motion(reduced_page, site):
    ready(reduced_page, site)
    assert reduced_page.evaluate("getComputedStyle(document.querySelector('#story .rain i')).animationName") == "none"


SKY = "document.querySelector('#contact canvas.stars')"


def test_contact_has_a_full_starfield_that_twinkles(page, site):
    ready(page, site)
    page.evaluate(SKY + ".scrollIntoView()")
    page.wait_for_timeout(900)
    assert page.locator("#contact canvas.stars").get_attribute("aria-hidden") == "true"
    assert int(page.evaluate(SKY + ".dataset.stars")) >= 250
    a = page.evaluate(SKY + ".toDataURL()")
    page.wait_for_timeout(500)
    assert page.evaluate(SKY + ".toDataURL()") != a


def test_starfield_holds_still_under_reduced_motion(reduced_page, site):
    ready(reduced_page, site)
    reduced_page.evaluate(SKY + ".scrollIntoView()")
    reduced_page.wait_for_timeout(500)
    a = reduced_page.evaluate(SKY + ".toDataURL()")
    reduced_page.wait_for_timeout(400)
    assert reduced_page.evaluate(SKY + ".toDataURL()") == a
    assert int(reduced_page.evaluate(SKY + ".dataset.stars")) >= 250


def test_hero_field_is_dense_and_many_characters_glint(page, site):
    ready(page, site, 2500)
    assert page.locator("#hero .hero-glyphs span").count() >= 300
    assert page.locator("#hero .hero-glyphs span.lit").count() >= 8

def test_dragging_the_stub_tears_it_and_opens_the_form(page, site):
    ready(page, site)
    to_pass(page)
    b = page.locator(STUB).bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 30, y, steps=4)
    page.mouse.up()
    page.wait_for_timeout(700)
    assert not page.locator(DIALOG).is_visible()  # too short: the stub springs back
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 150, y + 10, steps=8)
    page.mouse.up()
    page.locator(DIALOG).wait_for(state="visible", timeout=4000)
    assert "torn" in page.locator("#contact .ticket").get_attribute("class")
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    assert "torn" not in page.locator("#contact .ticket").get_attribute("class")


def test_stub_works_from_the_keyboard_and_pass_still_goes_to_linkedin(page, site):
    ready(page, site)
    to_pass(page)
    assert page.locator('#contact a[data-contact="pass"]').get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    page.locator(STUB).focus()
    page.keyboard.press("Enter")
    page.locator(DIALOG).wait_for(state="visible", timeout=4000)


def test_send_message_button_opens_the_form(page, site):
    ready(page, site)
    to_pass(page)
    page.locator("#contact [data-collab]").click()
    page.locator(DIALOG).wait_for(state="visible", timeout=4000)
    page.locator(DIALOG + " .collab-close").click()
    assert not page.locator(DIALOG).is_visible()


def test_form_copies_the_note_and_opens_linkedin(page, site):
    record_open(page)
    ready(page, site)
    to_pass(page)
    page.locator("#contact [data-collab]").click()
    d = page.locator(DIALOG)
    d.wait_for(state="visible", timeout=4000)
    d.locator("button[type=submit]").click()
    assert page.evaluate("window.__opened.length") == 0  # required fields missing
    d.locator("[name=name]").fill("Sari")
    d.locator("[name=org]").fill("EECC")
    d.locator('.topic[data-topic="Internship"]').click()
    d.locator("[name=message]").fill("Let's work together.")
    d.locator("button[type=submit]").click()
    note = "Hi Zein, I'm Sari from EECC.\nTopic: Internship\n\nLet's work together."
    assert page.evaluate("window.__copied") == note
    assert page.evaluate("window.__opened") == ["https://www.linkedin.com/in/hafidzzeinn"]
    assert d.locator(".collab-done").is_visible()
    assert d.locator(".collab-done textarea").input_value() == note


def test_form_hides_the_email_and_explains_linkedin(page, site):
    ready(page, site)
    to_pass(page)
    page.locator("#contact [data-collab]").click()
    d = page.locator(DIALOG)
    d.wait_for(state="visible", timeout=4000)
    text = d.inner_text()
    assert "@gmail" not in text and "LinkedIn" in text and "300" in text
    assert d.locator("input[type=email]").count() == 0


def test_form_fits_a_phone(mobile_page, site):
    ready(mobile_page, site)
    to_pass(mobile_page)
    mobile_page.locator(STUB).tap()
    d = mobile_page.locator(DIALOG)
    d.wait_for(state="visible", timeout=4000)
    b = d.bounding_box()
    assert b["x"] >= 0 and b["x"] + b["width"] <= 390 and b["height"] <= 844
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_form_opens_without_gsap(offline_page, site):
    ready(offline_page, site, 1500)
    offline_page.locator(STUB).click()
    offline_page.locator(DIALOG).wait_for(state="visible", timeout=4000)


def test_the_tear_opens_a_jagged_edge_on_both_pieces(page, site):
    ready(page, site)
    to_pass(page)
    get = """() => { const t = document.querySelector('#contact .ticket'), cs = getComputedStyle(t);
        return {tear: Number(cs.getPropertyValue('--tear')),
                card: getComputedStyle(t.querySelector('.pass-card')).clipPath.startsWith('polygon'),
                stub: getComputedStyle(t.querySelector('.pass-stub')).clipPath.startsWith('polygon'),
                rot: getComputedStyle(t.querySelector('.piece-stub')).transform}; }"""
    assert page.evaluate(get)["tear"] == 0  # joined: a clean perforation
    b = page.locator(STUB).bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 70, y + 4, steps=6)
    mid = page.evaluate(get)
    assert mid["tear"] > 0.9 and mid["card"] and mid["stub"] and mid["rot"] != "none", mid  # teeth open, stub peeled
    page.mouse.up()
    page.wait_for_function("Number(getComputedStyle(document.querySelector('#contact .ticket')).getPropertyValue('--tear')) < 0.05", timeout=3000)


def test_the_ticket_fits_a_phone_with_the_tear_edges(mobile_page, site):
    ready(mobile_page, site)
    mobile_page.evaluate("document.querySelector('#contact .ticket').scrollIntoView({block: 'center'})")
    mobile_page.wait_for_timeout(900)
    box = mobile_page.locator("#contact .ticket").bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= 390
    stub = mobile_page.locator(STUB).bounding_box()
    assert stub["width"] >= 80 and stub["height"] >= 44
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")
