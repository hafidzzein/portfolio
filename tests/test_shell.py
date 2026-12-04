"""Shared shell: nav, clock, theme default, clean console, mobile nav toggle."""
import re


def test_nav_links_and_clock(page, site):
    page.goto(site("index.html"))
    assert page.locator("#nav a").count() == 9  # logo + 7 links + Say hi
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
    assert ids == ["hero", "stats", "about", "doors", "story", "contact"]
    style = page.evaluate("""() => { const e = document.body.appendChild(document.createElement('span'));
        e.className = 'serif'; const cs = getComputedStyle(e); return [cs.fontStyle, cs.fontFamily]; }""")
    assert style[0] == "italic" and "Instrument Serif" in style[1], style


CURRENT = ".nav-links a[aria-current='page']"


def test_nav_spy_follows_section(page, site):
    page.goto(site("index.html"))
    page.wait_for_load_state("load")
    page.wait_for_timeout(900)
    for target, label in [("story", "My story"), ("contact", "Contact"), ("hero", "Home")]:
        page.evaluate("id => { const y = document.getElementById(id).getBoundingClientRect().top + scrollY - 60;"
                      " window.PF.jumpTo(Math.max(0, y)); }", target)
        page.wait_for_function("t => document.querySelector(\".nav-links a[aria-current='page']\").textContent.trim() === t",
                               arg=label, timeout=3000)
        assert page.locator(CURRENT).count() == 1


def test_nav_does_not_cover_lamp_cord(page, site):
    page.goto(site("index.html"))
    a = page.locator("#nav .nav-inner").bounding_box()
    b = page.locator(".lamp-cord").bounding_box()
    apart = (a["x"] + a["width"] <= b["x"] or b["x"] + b["width"] <= a["x"]
             or a["y"] + a["height"] <= b["y"] or b["y"] + b["height"] <= a["y"])
    assert apart, (a, b)
    assert a["width"] < 1200 and a["x"] > 40, a  # a floating capsule, not a full-width bar
