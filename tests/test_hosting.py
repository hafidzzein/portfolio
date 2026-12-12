"""404 page and sitemap that ship with the site."""
import re

from conftest import ROOT

PAGES = ["index.html", "finance.html", "data.html", "audit.html", "ai.html", "leadership.html"]


def test_404_renders_and_links_home(page, site):
    page.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    page.goto(site("404.html"))
    assert page.locator("h1").is_visible()
    assert page.locator('meta[name="robots"]').get_attribute("content") == "noindex"
    hrefs = page.eval_on_selector_all("a", "els => els.map(e => e.getAttribute('href'))")
    assert hrefs and all(h.startswith("https://hafidzzein.github.io/portfolio/") for h in hrefs)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_404_works_on_a_phone(mobile_page, site):
    mobile_page.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    mobile_page.goto(site("404.html"))
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    box = mobile_page.locator("a.go").bounding_box()
    assert box["height"] >= 44


def test_sitemap_lists_every_page_canonical():
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    listed = set(re.findall(r"<loc>([^<]+)</loc>", sitemap))
    canon = set()
    for p in PAGES:
        m = re.search(r'rel="canonical" href="([^"]+)"', (ROOT / p).read_text(encoding="utf-8"))
        canon.add(m.group(1))
    assert listed == canon
