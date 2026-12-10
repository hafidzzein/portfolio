"""Phone comfort and accessibility: print size, touch areas, back-to-top, skip link, names, image weight."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SIZE = "s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize)"


def test_phone_small_print_is_readable(mobile_page, site):
    p = mobile_page
    p.goto(site("index.html"))
    p.wait_for_timeout(900)
    for sel in ["#hero .sec-label", ".hero-city", ".hero-socials", ".cert-tag", ".cert-org", ".tool-rooms", ".col-counts", ".gal-meta"]:
        assert p.evaluate(SIZE, sel) >= 11, sel


def test_touch_links_have_room_around_them(mobile_page, site):
    p = mobile_page
    p.goto(site("index.html"))
    p.wait_for_timeout(1500)
    hit = """([sel, dy]) => { const a = document.querySelector(sel); a.scrollIntoView({block: 'center'});
      const r = a.getBoundingClientRect(); const y = dy < 0 ? r.top + dy : r.bottom + dy;
      const e = document.elementFromPoint(r.left + r.width / 2, y); return !!e && (e === a || a.contains(e)); }"""
    for sel in [".hero-socials a", ".footer-links a"]:
        for dy in (-10, 9):
            assert p.evaluate(hit, [sel, dy]), (sel, dy)


def test_phone_back_to_top_only_while_scrolling_up(mobile_page, site):
    p = mobile_page
    p.goto(site("index.html"))
    p.wait_for_timeout(900)
    show = "document.querySelector('.totop').classList.contains('show')"
    p.evaluate("scrollTo(0, 3000)")
    p.wait_for_timeout(500)
    assert not p.evaluate(show)
    p.evaluate("scrollTo(0, 2700)")
    p.wait_for_function(show, timeout=3000)
    p.evaluate("scrollTo(0, 3300)")
    p.wait_for_function("!" + show, timeout=3000)


def test_skip_link_is_the_first_stop(page, site):
    for name in ("index.html", "finance.html"):
        page.goto(site(name))
        page.wait_for_timeout(700)
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.textContent") == "Skip to content", name
        assert page.locator(".skip-link").bounding_box()["y"] >= 0
        page.keyboard.press("Enter")
        assert page.evaluate("document.activeElement.tagName") == "MAIN", name


def test_cards_have_spoken_names(page, site):
    page.goto(site("index.html"))
    name = page.locator('#tools .tool-card[data-tool="Python"]').get_attribute("aria-label")
    assert name.startswith("Python: ") and "Used in " in name and "&amp;" not in name, name
    for label in page.locator("#tools .tool-card").evaluate_all("els => els.map(e => e.getAttribute('aria-label'))"):
        assert "&amp;" not in label, label
    assert page.locator(".gal-card").first.get_attribute("aria-label").startswith("Open photo: ")


def test_phone_sql_tabs_are_all_in_view(mobile_page, site):
    p = mobile_page
    p.goto(site("data.html"))
    p.wait_for_timeout(900)
    tabs = p.locator(".sql-tabs [role=tab]")
    assert tabs.count() >= 3
    for i in range(tabs.count()):
        b = tabs.nth(i).bounding_box()
        assert b["x"] >= 0 and b["x"] + b["width"] <= 390, (i, b)


def test_photos_are_light_webp(page, site):
    files = list((ROOT / "assets/img/gallery").iterdir()) + list((ROOT / "assets/img/certs").iterdir())
    assert files and all(f.suffix == ".webp" for f in files), [f.name for f in files if f.suffix != ".webp"]
    assert sum(f.stat().st_size for f in files) < 1_800_000
    page.goto(site("index.html"))
    broken = page.evaluate("""async () => { const imgs = [...document.querySelectorAll('.cert-card img, .gal-card img, .col-preview img')];
      await Promise.all(imgs.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
      return imgs.filter(i => !i.naturalWidth).map(i => i.src); }""")
    assert broken == []
