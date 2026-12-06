"""On a phone the home page keeps the desktop's arrangement and scroll effects, scaled to fit."""
ANIM = "document.documentElement.classList.contains('anim')"


def ready(p, site):
    p.goto(site("index.html"))
    p.wait_for_function(ANIM)
    p.wait_for_timeout(1500)


def test_phone_hero_has_text_left_and_card_right(mobile_page, site):
    ready(mobile_page, site)
    copy = mobile_page.locator("#hero .hero-copy").bounding_box()
    card = mobile_page.locator("#hero .photo-card").bounding_box()
    assert copy["x"] + copy["width"] <= card["x"] + 4, (copy, card)   # side by side
    assert card["x"] + card["width"] <= 390 and card["width"] >= 110, card
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_phone_typed_role_does_not_move_what_is_below(mobile_page, site):
    ready(mobile_page, site)
    ys = []
    for _ in range(14):
        ys.append(mobile_page.locator("#hero .hero-ctas").bounding_box()["y"])
        mobile_page.wait_for_timeout(500)
    assert max(ys) - min(ys) < 1.5, ys


def test_phone_hero_travels_while_scrolling(mobile_page, site):
    ready(mobile_page, site)
    get = "() => ({y: gsap.getProperty('#hero .hero-copy', 'y'), op: Number(getComputedStyle(document.querySelector('#hero .hero-copy')).opacity)})"
    assert abs(mobile_page.evaluate(get)["y"]) < 2
    mobile_page.evaluate("scrollTo(0, 420)")
    mobile_page.wait_for_timeout(900)
    s = mobile_page.evaluate(get)
    assert s["y"] < -20 and s["op"] < 0.9, s


def test_phone_story_keeps_the_year_pinned_on_the_left(mobile_page, site):
    ready(mobile_page, site)
    mobile_page.evaluate("document.getElementById('story').scrollIntoView()")
    mobile_page.wait_for_timeout(1200)
    year = mobile_page.locator("#story .story-year").bounding_box()
    rail = mobile_page.locator("#story .story-rail").bounding_box()
    assert year["x"] + year["width"] <= rail["x"] + 4, (year, rail)
    assert mobile_page.evaluate("getComputedStyle(document.querySelector('#story .story-year')).position") == "sticky"
    mobile_page.evaluate("scrollBy(0, 500)")
    mobile_page.wait_for_timeout(700)
    pinned = mobile_page.locator("#story .story-year").bounding_box()["y"]
    assert 40 < pinned < 140, pinned  # 500px further down it is still in view, held under the header
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_phone_gallery_photos_slide_in_from_their_sides(mobile_page, site):
    ready(mobile_page, site)
    mobile_page.evaluate("document.getElementById('gallery').scrollIntoView()")
    mobile_page.wait_for_timeout(1500)
    ops = mobile_page.evaluate("[...document.querySelectorAll('.gal-item')].map(e => Number(getComputedStyle(e).opacity))")
    assert ops[0] > 0.9 and ops[-1] < 0.6, ops  # the first has arrived, the last is still on its way
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")
