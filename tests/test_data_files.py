"""File-level checks on the site."""
from conftest import ROOT

FIELD_PAGES = ["finance.html", "data.html", "audit-ai.html", "leadership.html"]


def test_readme_lists_all_placeholders(page, site):
    page.goto(site("index.html"))
    paths = page.evaluate("PF.lib.listPlaceholders(window.PORTFOLIO)")
    assert len(paths) > 0
    readme = (ROOT / "README.md").read_text(encoding="utf-8") if (ROOT / "README.md").exists() else ""
    missing = [p for p in paths if f"`{p}`" not in readme]
    assert missing == [], missing


def test_field_pages_exist():
    missing = [p for p in FIELD_PAGES if not (ROOT / p).exists()]
    assert missing == []
