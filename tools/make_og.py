"""Draw the picture shown when a link to the site is shared (assets/img/og.jpg, 1200 x 630).

Run again after changing the portrait, logo or wording below:
    python tools/make_og.py
Needs Playwright (already used by the tests) and an internet connection for the fonts.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/img/og.jpg"

HTML = """<!DOCTYPE html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@900&family=Inter:wght@300;400;500&display=block" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #ece6d8; font-family: Inter, sans-serif;
         background: radial-gradient(circle at 78% 8%, #3a3018, transparent 55%), #0f0e0b; }
  .brand { position: absolute; left: 72px; top: 60px; display: flex; align-items: center; gap: 16px; }
  .brand img { width: 52px; height: 52px; }
  .mono { font: 500 17px/1.6 Consolas, "Cascadia Mono", monospace; letter-spacing: .2em; text-transform: uppercase; color: #c9a54a; }
  .text { position: absolute; left: 72px; top: 176px; width: 680px; }
  h1 { font: 900 100px/1.05 Archivo, sans-serif; letter-spacing: -.035em; margin-bottom: 22px; white-space: nowrap; }
  p { font-size: 34px; font-weight: 300; line-height: 1.4; }
  .rooms { position: absolute; left: 72px; bottom: 62px; display: flex; gap: 12px; }
  .rooms span { font-size: 19px; font-weight: 500; padding: 12px 20px; border-radius: 99px; border: 1px solid rgba(255,255,255,.18); }
  .card { position: absolute; right: 86px; top: 104px; width: 334px; padding: 40px 12px 12px; border-radius: 26px; transform: rotate(4deg);
          background: linear-gradient(160deg, #2a261c, #13110d 60%); border: 1px solid rgba(255,255,255,.16); box-shadow: 0 40px 70px rgba(0,0,0,.55); }
  .card::before { content: ""; position: absolute; left: 50%; top: 14px; width: 62px; height: 11px; margin-left: -31px; border-radius: 99px; background: #050505; }
  .card img { display: block; width: 100%; height: 388px; object-fit: cover; border-radius: 16px; }
  .strap { position: absolute; right: 236px; top: -40px; width: 36px; height: 164px; transform: rotate(4deg); z-index: 2;
           background: linear-gradient(90deg, #14120d, #3d3627 50%, #14120d); border-inline: 1px solid rgba(231,207,124,.6); }
</style>
<div class="brand"><img src="logo.svg" alt=""><span class="mono">Portfolio &middot; '26</span></div>
<div class="text">
  <h1>Hi, I'm Zein.</h1>
  <p>Accounting student at<br>Universitas Diponegoro.<br>Aspiring financial and business analyst.</p>
</div>
<div class="rooms"><span>Finance</span><span>Data</span><span>Audit</span><span>AI</span><span>Leadership</span></div>
<div class="card"><img src="profile.jpg" alt=""></div>
<div class="strap"></div>
"""


def main():
    page_file = ROOT / "assets/img/.og.html"  # next to the pictures so file:// can load them
    page_file.write_text(HTML, encoding="utf-8")
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1200, "height": 630})
            page.goto(page_file.as_uri(), wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(OUT), type="jpeg", quality=88)
            browser.close()
    finally:
        page_file.unlink()
    print("wrote", OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
