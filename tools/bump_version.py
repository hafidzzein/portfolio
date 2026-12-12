"""Stamp every CSS/JS link in the HTML pages with ?v=<hash of all assets>.

Run after editing anything in assets/js or assets/css, before git push:
    python tools/bump_version.py

GitHub Pages lets browsers cache files for 10 minutes. Without a fresh ?v= a visitor could get a
new loader.js next to an old boot.js. The hash changes whenever any asset changes, so all links move together.
"""
import hashlib
import re
import sys
from pathlib import Path

PAGES = ["index.html", "finance.html", "data.html", "audit.html", "ai.html", "leadership.html"]
REF = re.compile(r'((?:src|href)="assets/(?:js|css)/[^"?]+)(?:\?v=[^"]*)?"')


def asset_hash(root):
    """Short hash over assets/js/*.js and assets/css/*.css. Line endings are normalised so
    Windows (CRLF) and GitHub (LF) checkouts agree."""
    root = Path(root)
    h = hashlib.sha1()
    files = sorted(list((root / "assets/js").glob("*.js")) + list((root / "assets/css").glob("*.css")))
    for f in files:
        h.update(f.relative_to(root).as_posix().encode())
        h.update(b"\0")
        h.update(f.read_bytes().replace(b"\r\n", b"\n"))
        h.update(b"\0")
    return h.hexdigest()[:8]


def apply(root):
    root = Path(root)
    version = asset_hash(root)
    changed = []
    for name in PAGES:
        page = root / name
        text = page.read_text(encoding="utf-8")
        new = REF.sub(lambda m: m.group(1) + "?v=" + version + '"', text)
        if new != text:
            page.write_text(new, encoding="utf-8", newline="")
            changed.append(name)
    return version, changed


if __name__ == "__main__":
    v, changed = apply(Path(__file__).resolve().parent.parent)
    print("version " + v + (": updated " + ", ".join(changed) if changed else ": already up to date"))
    sys.exit(0)
