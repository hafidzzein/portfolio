"""File-level checks on the site."""
from conftest import ROOT

FIELD_PAGES = ["finance.html", "data.html", "audit-ai.html", "leadership.html"]


def test_field_pages_exist():
    missing = [p for p in FIELD_PAGES if not (ROOT / p).exists()]
    assert missing == []
