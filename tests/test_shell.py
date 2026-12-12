"""Shared shell: nav, clock, theme default, clean console, mobile nav toggle."""
import re


def test_nav_links_and_clock(page, site):
    page.goto(site("index.html"))
    assert page.locator("#nav a").count() == 12  # logo + 9 links + Say hi, plus the phone menu's Say hi
    assert page.locator(".nav-cta").get_attribute("href") == "https://www.linkedin.com/in/hafidzzeinn"
    assert page.locator(".nav-logo").get_attribute("href") == "index.html"
    assert page.locator(".nav-links a", has_text="Finance").get_attribute("href") == "finance.html"
    assert page.locator(".nav-links a", has_text="Home").get_attribute("aria-current") == "page"
    clock = page.locator(".nav-clock").inner_text().strip()
    assert re.fullmatch(r"Semarang · \d{2}:\d{2}", clock), clock
    assert page.evaluate("document.documentElement.dataset.theme") == "dark"


def test_index_no_console_errors(page, site):
    page.goto(site("index.html"))
    page.wait_for_load_state("load")
    page.wait_for_timeout(300)
    assert page.console_errors == []


def test_mobile_nav_toggle(mobile_page, site):
    mobile_page.goto(site("index.html"))
    first = mobile_page.locator(".nav-links a").first
    assert not first.is_visible()
    mobile_page.locator(".nav-toggle").tap()
    assert first.is_visible()
    assert mobile_page.locator(".nav-toggle").get_attribute("aria-expanded") == "true"


def test_home_sections_in_order(page, site):
    page.goto(site("index.html"))
    ids = page.evaluate("[...document.querySelectorAll('main section[id]')].map(s => s.id)")
    assert ids == ["hero", "stats", "about", "doors", "certs", "tools", "story", "gallery", "contact"]
    style = page.evaluate("""() => { const e = document.body.appendChild(document.createElement('span'));
        e.className = 'punch'; const cs = getComputedStyle(e); return [cs.fontStyle, cs.fontFamily]; }""")
    assert style[0] == "normal" and "Archivo" in style[1], style


CURRENT = ".nav-links a[aria-current='page']"


def test_nav_spy_follows_section(page, site):
    page.goto(site("index.html"))
    page.wait_for_load_state("load")
    page.wait_for_timeout(900)
    for target, label in [("story", "My story"), ("gallery", "Gallery"), ("contact", "Contact"), ("hero", "Home")]:
        page.evaluate("id => { const y = document.getElementById(id).getBoundingClientRect().top + scrollY - 60;"
                      " window.PF.jumpTo(Math.max(0, y)); }", target)
        page.wait_for_function("t => document.querySelector(\".nav-links a[aria-current='page']\").textContent.trim() === t",
                               arg=label, timeout=3000)
        assert page.locator(CURRENT).count() == 1


def test_switch_sits_inside_the_capsule_at_every_width(page, site):
    for width in (390, 768, 834, 1024, 1366):
        page.set_viewport_size({"width": width, "height": 800})
        page.goto(site("index.html"))
        page.wait_for_timeout(600)
        nav = page.locator("#nav .nav-inner").bounding_box()
        assert nav["x"] >= 0 and nav["x"] + nav["width"] <= width, (width, nav)
        for sel in (".theme-switch", ".nav-logo"):
            b = page.locator("#nav " + sel).bounding_box()
            assert b["x"] >= nav["x"] and b["x"] + b["width"] <= nav["x"] + nav["width"] + 0.5, (width, sel, b, nav)
        assert page.evaluate("document.querySelector('.nav-inner').scrollWidth <= document.querySelector('.nav-inner').clientWidth + 1"), width


PILL = "(() => { const p = document.querySelector('.nav-pill').getBoundingClientRect(); return [p.left, p.width]; })()"


def link_box(page, href):
    b = page.locator('#nav .nav-links a[href="%s"]' % href).bounding_box()
    return [b["x"], b["width"]]


def test_nav_pill_sits_on_the_current_link_and_slides_to_the_hovered_one(page, site):
    page.goto(site("index.html"))
    page.wait_for_timeout(700)
    near = lambda a, b: all(abs(x - y) < 1.5 for x, y in zip(a, b))
    assert near(page.evaluate(PILL), link_box(page, "index.html"))
    assert "lit" in page.locator('#nav .nav-links a[href="index.html"]').get_attribute("class")
    page.locator('#nav a[href="data.html"]').hover()
    page.wait_for_timeout(600)
    assert near(page.evaluate(PILL), link_box(page, "data.html"))
    page.mouse.move(700, 500)
    page.wait_for_timeout(600)
    assert near(page.evaluate(PILL), link_box(page, "index.html"))
    page.evaluate("document.getElementById('gallery').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(900)
    assert near(page.evaluate(PILL), link_box(page, "index.html#gallery"))


def test_nav_pill_on_a_room_page_and_hidden_in_the_phone_menu(page, mobile_page, site):
    page.goto(site("finance.html"))
    page.wait_for_timeout(700)
    b = page.evaluate(PILL)
    assert abs(b[0] - link_box(page, "finance.html")[0]) < 1.5
    mobile_page.goto(site("index.html"))
    mobile_page.locator(".nav-toggle").tap()
    assert not mobile_page.locator(".nav-pill").is_visible()


OPEN = "document.querySelector('.nav-links').classList.contains('open')"


def menu(p, site, name="index.html"):
    p.goto(site(name))
    p.wait_for_timeout(900)
    p.locator(".nav-toggle").tap()
    p.wait_for_timeout(700)


def test_phone_menu_shows_rooms_as_coloured_tiles(mobile_page, site):
    p = mobile_page
    menu(p, site, "finance.html")
    tiles = p.locator(".nav-links a.nav-room")
    assert tiles.count() == 5
    boxes = [tiles.nth(i).bounding_box() for i in range(5)]
    assert abs(boxes[0]["y"] - boxes[1]["y"]) < 1 and boxes[2]["y"] > boxes[0]["y"] + 40, boxes  # two by two
    assert boxes[4]["y"] > boxes[2]["y"] + 40 and boxes[4]["width"] > 1.8 * boxes[0]["width"], boxes  # the odd one out spans the row
    colours = tiles.evaluate_all("els => els.map(e => getComputedStyle(e).backgroundColor)")
    assert len(set(colours)) == 5, colours
    assert p.locator(".nav-links a[aria-current='page']").inner_text().strip() == "Finance"
    cta = p.locator(".nav-menu-cta")
    assert cta.is_visible() and "linkedin.com" in cta.get_attribute("href")
    assert p.locator(".nav-toggle").inner_text().strip() in ("Menu", "")  # the name stays for screen readers
    assert p.get_by_role("button", name="Menu").count() == 1
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert p.console_errors == []


def test_phone_menu_closes_on_outside_tap_and_escape(mobile_page, site):
    p = mobile_page
    menu(p, site)
    assert p.evaluate(OPEN) and p.evaluate("getComputedStyle(document.documentElement).overflow") == "hidden"
    p.touchscreen.tap(195, 800)  # the blurred page below the panel
    assert not p.evaluate(OPEN) and p.url.endswith("index.html")
    assert p.evaluate("getComputedStyle(document.documentElement).overflow") != "hidden"
    p.locator(".nav-toggle").tap()
    p.keyboard.press("Escape")
    assert not p.evaluate(OPEN)
    assert p.locator(".nav-toggle").get_attribute("aria-expanded") == "false"


def test_phone_menu_link_closes_and_goes_there(mobile_page, site):
    p = mobile_page
    menu(p, site)
    p.locator('.nav-links a[href="index.html#gallery"]').tap()
    assert not p.evaluate(OPEN)
    p.wait_for_function("(() => { const t = document.getElementById('gallery').getBoundingClientRect().top; return t > -20 && t < 120; })()", timeout=5000)


def test_phone_menu_extras_stay_off_the_desktop(page, site):
    page.goto(site("index.html"))
    for sel in (".nav-group", ".nav-menu-cta", ".nav-scrim", ".nav-ico"):
        assert not page.locator(sel).first.is_visible(), sel
