"""File-level checks on the site."""
from conftest import ROOT

FIELD_PAGES = ["finance.html", "data.html", "audit.html", "ai.html", "leadership.html"]


def test_readme_lists_all_placeholders(page, site):
    page.goto(site("index.html"))
    paths = page.evaluate("PF.lib.listPlaceholders(window.PORTFOLIO)")
    assert len(paths) > 0
    readme = (ROOT / "README.md").read_text(encoding="utf-8") if (ROOT / "README.md").exists() else ""
    missing = [p for p in paths if f"`{p}`" not in readme]
    assert missing == [], missing


def test_certificate_images_match_files_on_disk(page, site):
    page.goto(site("index.html"))
    used = page.evaluate("PORTFOLIO.fields.flatMap(f => f.items).filter(i => i.kind === 'cert' && i.image).map(i => i.image.src)")
    on_disk = sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "assets" / "img" / "certs").glob("*"))
    assert sorted(used) == on_disk
    assert on_disk, "no certificate images"


def test_field_pages_exist():
    missing = [p for p in FIELD_PAGES if not (ROOT / p).exists()]
    assert missing == []
