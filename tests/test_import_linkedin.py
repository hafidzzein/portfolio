"""LinkedIn CSV import: new items only, nothing private published, data.js never edited."""
import shutil
import sys
from datetime import date

import pytest

from conftest import ROOT

sys.path.insert(0, str(ROOT / "tools"))
import import_linkedin as li  # noqa: E402

CERT_HEAD = "Name,Url,Authority,Started On,Finished On,License Number\n"
POS_HEAD = "Company Name,Title,Description,Location,Started On,Finished On\n"
CERTS = CERT_HEAD + (
    "Intermediate SQL,https://example.com/a,DataCamp,Sep 2026,,SECRET-1\n"
    'New Course,https://example.com/b,"Some, School",Dec 2026,,SECRET-2\n'
    "Tax Course,https://klc2.kemenkeu.go.id/x,Kemenkeu,Dec 2026,,SECRET-3\n")
POSITIONS = POS_HEAD + (
    "EECC FEB UNDIP,Secretary,Old role,Semarang,Feb 2025,Nov 2025\n"
    "Some Firm,Intern,Call me at +62 812-3456-7890,Jakarta,Jan 2027,\n")


@pytest.fixture
def copy(tmp_path):
    """A throwaway copy of the site with no imported items, plus an export folder outside it."""
    site_dir = tmp_path / "site"
    for sub in ("assets", "tools"):
        shutil.copytree(ROOT / sub, site_dir / sub)
    for f in ROOT.glob("*.html"):
        shutil.copy(f, site_dir / f.name)
    li.write_entries(site_dir, [])
    export = tmp_path / "export"
    export.mkdir()
    (export / "Certifications.csv").write_text(CERTS, encoding="utf-8-sig")
    (export / "Positions.csv").write_text(POSITIONS, encoding="utf-8")
    return site_dir, export


def run(site_dir, export, answers):
    answers = iter(answers)
    out = []
    li.main([str(export)], root=site_dir, ask=lambda q: next(answers), say=out.append, today=date(2027, 3, 5))
    return "\n".join(out)


def test_only_items_missing_from_the_site_are_offered(copy):
    site_dir, export = copy
    new = li.new_items(site_dir, li.read_export(export, date(2027, 3, 5)))
    assert [c["title"] for c in new] == ["New Course", "Tax Course", "Intern"]


def test_import_writes_chosen_items_and_leaves_data_js_alone(copy):
    site_dir, export = copy
    before = (site_dir / "assets/js/data.js").read_bytes()
    # New Course -> Finance, code, description, keep the link; Tax Course -> Audit, description; Intern -> Leadership
    out = run(site_dir, export, ["1", "nc", "Learned things.", "y", "3", "", "4", ""])
    cert, tax, job = li.read_entries(site_dir)
    assert cert == {"field": "finance", "item": {"kind": "cert", "title": "New Course", "org": "Some, School",
                    "date": "Dec 2026", "desc": "Learned things.", "tags": [], "link": "https://example.com/b", "code": "NC"}}
    assert tax["field"] == "audit-ai" and tax["item"]["link"] is None
    assert job["item"]["start"] == "2027-01" and job["item"]["end"] == "2027-03"
    assert job["item"]["date"] == "Jan 2027 – Present"
    assert job["item"]["desc"] == ""
    written = (site_dir / "assets/js/data.linkedin.js").read_text(encoding="utf-8")
    for private in ("SECRET", "812-3456", "klc2", "Jakarta"):
        assert private not in written
    assert "phone" in out.lower() or "email" in out.lower()
    assert (site_dir / "assets/js/data.js").read_bytes() == before
    assert run(site_dir, export, []).count("Tidak ada item baru") == 1


def test_link_is_off_unless_confirmed_and_skips_are_remembered(copy):
    site_dir, export = copy
    run(site_dir, export, ["2", "", "", "s", "q"])
    entries = li.read_entries(site_dir)
    assert [e["item"]["link"] for e in entries] == [None]
    assert [c["title"] for c in li.new_items(site_dir, li.read_export(export, date(2027, 3, 5)))] == ["Intern"]


def test_export_folder_inside_the_project_is_refused(copy):
    site_dir, export = copy
    inside = site_dir / "export"
    shutil.copytree(export, inside)
    with pytest.raises(SystemExit):
        run(site_dir, inside, [])


def test_unknown_columns_are_reported(copy):
    site_dir, export = copy
    (export / "Certifications.csv").write_text("Nama,Penerbit\nx,y\n", encoding="utf-8")
    with pytest.raises(SystemExit, match="Nama, Penerbit"):
        run(site_dir, export, [])


def test_imported_items_show_on_the_site(copy, _browser):
    site_dir, export = copy
    run(site_dir, export, ["1", "NC", "", "n", "3", "", "4", ""])
    ctx = _browser.new_context(reduced_motion="reduce")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((site_dir / "finance.html").as_uri())
    assert page.locator(".term-key").first.inner_text().split()[0] == "NC"
    page.goto((site_dir / "audit-ai.html").as_uri())
    assert page.locator(".paper").count() == 14
    page.goto((site_dir / "leadership.html").as_uri())
    assert page.locator(".fo-tab").count() == 6
    assert errors == []
    ctx.close()
