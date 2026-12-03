"""File-level checks on the site."""
import pytest

from conftest import ROOT

FIELD_PAGES = ["finance.html", "data.html", "audit-ai.html", "leadership.html"]


@pytest.mark.xfail(strict=True, reason="pages land in Task 8")
def test_field_pages_exist():
    missing = [p for p in FIELD_PAGES if not (ROOT / p).exists()]
    assert missing == []
