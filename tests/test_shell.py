"""Shared shell: nav, clock, theme default, clean console, mobile nav toggle."""
import re


def test_nav_links_and_clock(page, site):
    page.goto(site("index.html"))
    assert page.locator("#nav a").count() == 10  # logo + 8 links + Say hi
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
