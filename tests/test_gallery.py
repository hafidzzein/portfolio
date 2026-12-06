"""Home "Events & milestones": photos drift in around a fixed heading, and a viewer opens on tap."""
from PIL import Image

from conftest import ROOT

ANIM = "document.documentElement.classList.contains('anim')"


def open_home(page, site):
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)


def go_to_gallery(page):
    page.evaluate("document.getElementById('gallery').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(1200)


def test_gallery_files_match_data(page, site):
    page.goto(site("index.html"))
    items = page.evaluate("PORTFOLIO.gallery")
    assert len(items) >= 4
    on_disk = sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "assets" / "img" / "gallery").glob("*"))
    assert sorted(i["src"] for i in items) == on_disk
    for i in items:
        assert i["alt"].strip() and i["title"].strip() and i["text"].strip(), i["src"]
        with Image.open(ROOT / i["src"]) as im:
            assert im.size == (i["w"], i["h"]), i["src"]  # stated size = real size, so nothing jumps while loading
            assert len(im.getexif()) == 0, f"{i['src']} still carries camera/location metadata"
        assert (ROOT / i["src"]).stat().st_size < 400_000, i["src"]


def test_gallery_is_between_story_and_contact_and_numbered(page, site):
    open_home(page, site)
    order = page.evaluate("[...document.querySelectorAll('main > section')].map(s => s.id)")
    assert order.index("story") + 1 == order.index("gallery") == order.index("contact") - 1
    assert page.locator("#gallery .sec-label").inner_text().lower().startswith("08 / events")
    assert page.locator("#contact .sec-label").inner_text().lower().startswith("09 / contact")


def test_desktop_photos_flank_a_sticky_heading(page, site):
    open_home(page, site)
    go_to_gallery(page)
    page.evaluate("window.scrollBy(0, 400)")
    page.wait_for_timeout(1500)
    head = page.locator(".gal-head").bounding_box()
    cards = page.locator(".gal-card")
    assert cards.count() == page.evaluate("PORTFOLIO.gallery.length")
    boxes = [cards.nth(i).bounding_box() for i in range(cards.count())]
    for i, b in enumerate(boxes):
        if i % 2 == 0:
            assert b["x"] + b["width"] <= head["x"] + 2, (i, b, head)
        else:
            assert b["x"] >= head["x"] + head["width"] - 2, (i, b, head)
    assert page.evaluate("getComputedStyle(document.querySelector('.gal-head')).position") == "sticky"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_photos_slide_in_while_scrolling(page, site):
    open_home(page, site)
    page.evaluate("PF.lenis ? PF.lenis.scrollTo(document.getElementById('gallery').offsetTop - 200, {immediate: true, force: true}) : scrollTo(0, document.getElementById('gallery').offsetTop - 200)")
    page.wait_for_timeout(1500)
    page.evaluate("window.scrollBy(0, 1)")
    # the first card has settled; the last one is still below the fold and has not arrived
    first = page.evaluate("Number(getComputedStyle(document.querySelector('.gal-item')).opacity)")
    last = page.evaluate("Number(getComputedStyle([...document.querySelectorAll('.gal-item')].pop()).opacity)")
    assert first > 0.95 and last < 0.5, (first, last)


def test_all_photos_load(page, site):
    open_home(page, site)
    n = page.locator(".gal-card img").count()
    for i in range(n):
        page.locator(".gal-card img").nth(i).scroll_into_view_if_needed()
        page.wait_for_function("(i) => document.querySelectorAll('.gal-card img')[i].naturalWidth > 0", arg=i, timeout=8000)
    assert page.console_errors == []


def test_viewer_opens_navigates_and_returns_focus(page, site):
    open_home(page, site)
    go_to_gallery(page)
    card = page.locator(".gal-card").nth(1)
    card.scroll_into_view_if_needed()
    card.click()
    page.wait_for_selector("dialog.lb[open]")
    assert page.locator(".lb-count").inner_text() == "2 / " + str(page.evaluate("PORTFOLIO.gallery.length"))
    assert page.locator(".lb-img").get_attribute("alt")
    assert page.evaluate("document.activeElement.classList.contains('lb-close')")
    page.keyboard.press("ArrowRight")
    assert page.locator(".lb-count").inner_text().startswith("3 /")
    page.locator(".lb-prev").click()
    page.locator(".lb-prev").click()
    assert page.locator(".lb-count").inner_text().startswith("1 /")
    page.keyboard.press("ArrowLeft")  # wraps to the last photo
    assert page.locator(".lb-count").inner_text().startswith(str(page.evaluate("PORTFOLIO.gallery.length")))
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog.lb[open]", state="detached")
    last = page.evaluate("PORTFOLIO.gallery.length - 1")
    page.wait_for_function("(i) => document.activeElement.dataset.i === i", arg=str(last))  # the card of the photo you ended on


def test_viewer_fits_a_phone(mobile_page, site):
    mobile_page.goto(site("index.html"))
    mobile_page.wait_for_function(ANIM)
    mobile_page.evaluate("document.getElementById('gallery').scrollIntoView()")
    mobile_page.wait_for_timeout(1000)
    mobile_page.locator(".gal-card").first.tap()
    mobile_page.wait_for_selector("dialog.lb[open]")
    mobile_page.wait_for_timeout(500)  # the opening animation scales it slightly
    box = mobile_page.locator("dialog.lb").bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= 390 and box["y"] >= 0 and box["y"] + box["height"] <= 844
    for sel in (".lb-close", ".lb-prev", ".lb-next"):
        b = mobile_page.locator(sel).bounding_box()
        assert b["width"] >= 44 and b["height"] >= 44, sel


def test_phone_two_column_zigzag_without_overflow(mobile_page, site):
    mobile_page.goto(site("index.html"))
    mobile_page.wait_for_function(ANIM)
    mobile_page.evaluate("document.getElementById('gallery').scrollIntoView()")
    mobile_page.wait_for_timeout(1500)
    a = mobile_page.locator(".gal-item").nth(0).bounding_box()
    b = mobile_page.locator(".gal-item").nth(1).bounding_box()
    assert b["x"] > a["x"] + a["width"] - 4 and b["y"] - a["y"] >= 16, (a, b)
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_reduced_motion_shows_everything_at_once(reduced_page, site):
    reduced_page.goto(site("index.html"))
    reduced_page.wait_for_selector(".gal-card")
    ops = reduced_page.evaluate("[...document.querySelectorAll('.gal-item')].map(e => Number(getComputedStyle(e).opacity))")
    assert ops and all(o == 1 for o in ops)


def test_quick_jump_knows_the_gallery(page, site):
    open_home(page, site)
    page.keyboard.press("Control+k")
    page.wait_for_selector("dialog.jump[open]")
    page.keyboard.type("photos")
    page.keyboard.press("Enter")
    page.wait_for_function("document.getElementById('gallery').getBoundingClientRect().top < 300", timeout=6000)


def test_stars_rise_behind_the_photos(page, site):
    open_home(page, site)
    assert page.locator("#gallery .rain.rise i").count() > 10
    assert page.evaluate("getComputedStyle(document.querySelector('#gallery .rain.rise i')).animationName") == "rise"
    assert page.evaluate("getComputedStyle(document.querySelector('#story .rain i')).animationName") == "fall"
    assert page.evaluate("getComputedStyle(document.querySelector('#gallery .rain')).pointerEvents") == "none"
