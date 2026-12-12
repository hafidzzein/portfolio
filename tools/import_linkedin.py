"""Add new certificates and positions from a LinkedIn data export to the site.

    python tools/import_linkedin.py "C:\\Users\\kamu\\Downloads\\linkedin"

The folder holds Certifications.csv and/or Positions.csv and must be outside the project.
Only assets/js/data.linkedin.js is written; data.js is never edited. Nothing is committed or pushed.
"""
import csv
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path

import bump_version

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = "assets/js/data.linkedin.js"
SKIP_FILE = ".linkedin-skip.json"
ROOMS = {"1": "finance", "2": "data", "3": "audit", "4": "ai", "5": "leadership"}
BLOCKED_LINKS = ("klc2.kemenkeu.go.id",)  # shows identity data without a login
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.\w+")
PHONE = re.compile(r"\+?\d[\d\s().-]{7,}\d")
STRING = r'"((?:[^"\\]|\\.)*)"'
HEADER = """/* Ditulis oleh tools/import_linkedin.py. Boleh diperiksa; kalau diedit, pertahankan bentuk JSON-nya. */
window.PF_LINKEDIN = /*ITEMS*/"""
FOOTER = """/*END*/;
if (!window.PF_NO_LINKEDIN) window.PF.lib.mergeImported(window.PORTFOLIO, window.PF_LINKEDIN);
"""


def read_entries(root):
    path = Path(root) / DATA_FILE
    if not path.exists():
        return []
    text = path.read_text(encoding="utf-8")
    start = text.index("/*ITEMS*/") + len("/*ITEMS*/")
    return json.loads(text[start:text.rindex("/*END*/")])


def write_entries(root, entries):
    body = json.dumps(entries, ensure_ascii=False, indent=2)
    (Path(root) / DATA_FILE).write_text(HEADER + body + FOOTER, encoding="utf-8", newline="\n")


def read_csv(path, required):
    with open(path, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        found = reader.fieldnames or []
        missing = [c for c in required if c not in found]
        if missing:
            sys.exit("%s: kolom %s tidak ada. Kolom yang terbaca: %s" % (path.name, ", ".join(missing), ", ".join(found)))
        return [{k: (v or "").strip() for k, v in row.items() if k} for row in reader]


def month(text):
    """'Sep 2026', '2026-09' or '2026' -> date on the first of that month, else None."""
    for fmt in ("%b %Y", "%B %Y", "%Y-%m", "%Y"):
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            pass
    return None


def read_export(folder, today):
    folder = Path(folder)
    certs, positions = folder / "Certifications.csv", folder / "Positions.csv"
    if not certs.exists() and not positions.exists():
        sys.exit("Certifications.csv atau Positions.csv tidak ditemukan di " + str(folder))
    found = []
    if certs.exists():
        for row in read_csv(certs, ["Name", "Authority", "Started On", "Url"]):
            if row["Name"]:
                found.append({"kind": "cert", "title": row["Name"], "org": row["Authority"],
                              "date": row["Started On"], "desc": "", "url": row["Url"]})
    if positions.exists():
        for row in read_csv(positions, ["Company Name", "Title", "Description", "Started On", "Finished On"]):
            start = month(row["Started On"])
            if not row["Title"]:
                continue
            if not start:
                print("Dilewati (tanggal mulai tidak terbaca): " + row["Title"])
                continue
            end = month(row["Finished On"])
            first = start.strftime("%b %Y")
            if not end:
                label = first + " – Present"
            else:
                label = first if end == start else first + " – " + end.strftime("%b %Y")
            found.append({"kind": "role", "title": row["Title"], "org": row["Company Name"], "date": label,
                          "desc": row["Description"], "url": "", "start": start.strftime("%Y-%m"),
                          "end": max(end or today, start).strftime("%Y-%m")})
    return found


def norm(title):
    return re.sub(r"[\W_]+", "", title.casefold())


def known_items(root):
    """(certificate titles, [(role title, start month)]) already on the site or skipped before."""
    root = Path(root)
    certs, roles = set(), []
    text = (root / "assets/js/data.js").read_text(encoding="utf-8")
    for line in text.splitlines():
        m = re.search(r"\bcert\(" + STRING, line)
        if m:
            certs.add(norm(m.group(1)))
        m = re.search(r"\brole\(" + STRING + r'.*"(\d{4}-\d{2})",\s*"\d{4}-\d{2}"(?:,\s*"[^"]*")?\)', line)  # the last, optional string is the short tab name
        if m:
            roles.append((norm(m.group(1)), m.group(2)))
    skip = root / SKIP_FILE
    done = [e["item"] for e in read_entries(root)]
    if skip.exists():
        done += json.loads(skip.read_text(encoding="utf-8"))
    for item in done:
        if item["kind"] == "cert":
            certs.add(norm(item["title"]))
        else:
            roles.append((norm(item["title"]), item["start"]))
    return certs, roles


def new_items(root, found):
    certs, roles = known_items(root)

    def known(c):
        title = norm(c["title"])
        if c["kind"] == "cert":
            return title in certs
        return any(start == c["start"] and (title.startswith(t) or t.startswith(title)) for t, start in roles)

    return [c for c in found if not known(c)]


def is_private(text):
    return bool(EMAIL.search(text)) or any(sum(ch.isdigit() for ch in m) >= 9 for m in PHONE.findall(text))


def usable_link(url):
    return url.startswith("https://") and not any(host in url.lower() for host in BLOCKED_LINKS)


def build_entry(c, room, ask, say):
    item = {"kind": c["kind"], "title": c["title"], "org": c["org"], "date": c["date"],
            "desc": c["desc"], "tags": [], "link": None}
    if c["kind"] == "cert":
        if room == "finance":
            item["code"] = ask("  Kode pendek untuk terminal (mis. BMC, kosong = otomatis): ").strip().upper() or None
    else:
        item["start"], item["end"] = c["start"], c["end"]
    if is_private(item["desc"]):
        say("  Deskripsi dibuang: berisi email atau nomor telepon (phone).")
        item["desc"] = ""
    if not item["desc"]:
        typed = ask("  Deskripsi singkat (boleh kosong): ").strip()
        if is_private(typed):
            say("  Tidak dipakai: berisi email atau nomor telepon.")
            typed = ""
        item["desc"] = typed
    if c["url"]:
        if not usable_link(c["url"]):
            say("  Link verifikasi tidak dipasang (bukan https atau masuk daftar blokir).")
        else:
            say("  Link verifikasi: " + c["url"])
            say("  Buka dulu tanpa login. Pasang hanya kalau tidak menampilkan data pribadi.")
            if ask("  Sudah dicek dan aman, pasang? (y/N): ").strip().lower() == "y":
                item["link"] = c["url"]
    return {"field": room, "item": item}


def main(argv=None, root=ROOT, ask=input, say=print, today=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        sys.exit(__doc__)
    root, folder = Path(root).resolve(), Path(argv[0]).resolve()
    if folder == root or root in folder.parents:
        sys.exit("Pindahkan folder ekspor ke luar project (isinya bisa data pribadi dan ikut ter-push).")
    new = new_items(root, read_export(folder, today or date.today()))
    if not new:
        say("Tidak ada item baru.")
        return 0
    entries, added = read_entries(root), 0
    skip_path = root / SKIP_FILE
    skipped = json.loads(skip_path.read_text(encoding="utf-8")) if skip_path.exists() else []
    say("%d item belum ada di situs." % len(new))
    for c in new:
        say("\n[%s] %s · %s · %s" % ("sertifikat" if c["kind"] == "cert" else "posisi", c["title"], c["org"], c["date"]))
        choice = ""
        while choice not in ROOMS and choice not in ("s", "q"):
            choice = ask("  1 Finance, 2 Data, 3 Audit, 4 AI, 5 Leadership, s lewati, q berhenti: ").strip().lower()
        if choice == "q":
            break
        if choice == "s":
            skipped.append({k: c[k] for k in ("kind", "title", "start") if k in c})
            skip_path.write_text(json.dumps(skipped, ensure_ascii=False, indent=2), encoding="utf-8")
            continue
        entries.append(build_entry(c, ROOMS[choice], ask, say))
        added += 1
        write_entries(root, entries)  # saved per item, so stopping halfway loses nothing
    if added:
        bump_version.apply(root)
        say("\n%d item ditambahkan ke %s. Buka halamannya untuk cek; commit dan push dilakukan sendiri." % (added, DATA_FILE))
    return 0


if __name__ == "__main__":
    sys.exit(main())
