"""Every page links its CSS/JS with ?v=<hash of all assets>, so a deploy never mixes cached old files with new ones."""
import re
import sys

from conftest import ROOT

sys.path.insert(0, str(ROOT / "tools"))
import bump_version  # noqa: E402

PAGES = ["index.html", "finance.html", "data.html", "audit.html", "ai.html", "leadership.html"]
REF = re.compile(r'(?:src|href)="(assets/(?:js|css)/[^"]+)"')


def refs(page):
    return REF.findall((ROOT / page).read_text(encoding="utf-8"))


def test_every_asset_link_is_versioned():
    unversioned = [(p, r) for p in PAGES for r in refs(p) if "?v=" not in r]
    assert unversioned == []


def test_version_matches_current_assets():
    want = bump_version.asset_hash(ROOT)
    stale = [(p, r) for p in PAGES for r in refs(p) if not r.endswith("?v=" + want)]
    assert stale == [], "assets changed: run  python tools/bump_version.py"


def test_hash_ignores_line_endings(tmp_path):
    for sub in ("assets/js", "assets/css"):
        (tmp_path / sub).mkdir(parents=True)
    (tmp_path / "assets/js/a.js").write_bytes(b"x\r\ny\r\n")
    (tmp_path / "assets/css/a.css").write_bytes(b"z\r\n")
    crlf = bump_version.asset_hash(tmp_path)
    (tmp_path / "assets/js/a.js").write_bytes(b"x\ny\n")
    (tmp_path / "assets/css/a.css").write_bytes(b"z\n")
    assert bump_version.asset_hash(tmp_path) == crlf


def test_versioned_page_still_runs(page, site):
    page.goto(site("index.html"))
    assert page.locator("#doors a.room-col").count() == 5
    assert page.console_errors == []
