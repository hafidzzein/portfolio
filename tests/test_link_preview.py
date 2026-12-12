"""What LinkedIn, WhatsApp and friends read when a link to the site is shared. They run no JavaScript."""
import struct
from html.parser import HTMLParser
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hafidzzein.github.io/portfolio/"
PAGES = ["index.html", "finance.html", "data.html", "audit.html", "ai.html", "leadership.html"]


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta, self.links, self.title, self._in_title = {}, {}, "", False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and ("property" in a or "name" in a):
            key = a.get("property") or a["name"]
            assert key not in self.meta, "duplicate meta " + key
            self.meta[key] = a.get("content", "")
        if tag == "link":
            self.links[a.get("rel")] = a.get("href")
        self._in_title = tag == "title"

    def handle_data(self, data):
        if self._in_title:
            self.title += data

    def handle_endtag(self, tag):
        self._in_title = False


def head(name):
    h = Head()
    h.feed((ROOT / name).read_text(encoding="utf-8"))
    return h


def jpeg_size(data):
    i = 2
    while i < len(data):
        marker, length = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
        if marker in (0xC0, 0xC1, 0xC2):
            height, width = struct.unpack(">HH", data[i + 5:i + 9])
            return width, height
        i += 2 + length
    raise AssertionError("not a JPEG")


@pytest.mark.parametrize("name", PAGES)
def test_page_says_how_to_preview_it(name):
    h = head(name)
    url = SITE if name == "index.html" else SITE + name
    assert h.meta["og:type"] == "website"
    assert h.meta["og:title"] == h.title
    assert 50 <= len(h.meta["description"]) <= 200
    assert h.meta["og:description"] == h.meta["description"]
    assert h.meta["og:url"] == url and h.links["canonical"] == url
    assert h.meta["og:image"] == SITE + "assets/img/og.jpg"
    assert (h.meta["og:image:width"], h.meta["og:image:height"]) == ("1200", "630")
    assert h.meta["og:image:alt"]
    assert h.meta["twitter:card"] == "summary_large_image"
    assert "@gmail" not in (ROOT / name).read_text(encoding="utf-8")


def test_preview_image_is_the_right_size_and_light_enough():
    data = (ROOT / "assets/img/og.jpg").read_bytes()
    assert jpeg_size(data) == (1200, 630)
    assert len(data) < 300_000  # WhatsApp drops heavy previews
