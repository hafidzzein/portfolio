"""Shared shell: nav, clock, theme default, clean console, mobile nav toggle."""
import re


def test_nav_links_and_clock(page, site):
    page.goto(site("index.html"))
    assert page.locator("#nav a").count() == 8  # logo + 7 links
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
