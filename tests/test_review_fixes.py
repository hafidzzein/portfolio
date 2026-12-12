"""Regression tests for findings from the final whole-branch review."""

ANIM = "document.documentElement.classList.contains('anim')"


def test_open_column_fits_short_laptop(_browser, site):
    ctx = _browser.new_context(viewport={"width": 1280, "height": 600})
    page = ctx.new_page()
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(1500)
    top, bottom = page.evaluate("""() => { const r = document.querySelector('[data-field=finance] .col-body').getBoundingClientRect();
        return [r.top, r.bottom]; }""")
    h = page.evaluate("innerHeight")
    ctx.close()
    assert top >= 0 and bottom <= h, (top, bottom, h)


def test_keyboard_reaches_all_rooms(page, site):
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.locator('#doors a.room-col[data-field="finance"]').focus()
    seen = ["finance"]
    for _ in range(4):
        page.keyboard.press("Tab")
        seen.append(page.evaluate("document.activeElement.dataset.field || document.activeElement.textContent"))
    assert seen == ["finance", "data", "audit", "ai", "leadership"], seen
    assert page.evaluate("document.querySelector('.room-cols').dataset.active") == "leadership"


CONTRAST_JS = """sel => {
  const lum = c => { const [r, g, b] = c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number).map(v => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const el = document.querySelector(sel); const cs = getComputedStyle(el);
  let bg = cs.backgroundColor, n = el;
  while ((bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && n.parentElement) { n = n.parentElement; bg = getComputedStyle(n).backgroundColor; }
  if (bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() === '#e3d8c1' ? 'rgb(227, 216, 193)' : 'rgb(14, 14, 16)';
  const a = lum(cs.color), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}"""


def test_light_mode_small_gold_text_contrast(page, site):
    page.goto(site("index.html"))
    page.evaluate("localStorage.setItem('pf-theme', 'light')")
    page.reload()
    for sel in ["#hero .sec-label", ".hero-socials a", "#doors .sec-label", ".col-counts", ".story-when", "#contact .sec-label", ".pass-meta", "#hero .btn-gold"]:
        ratio = page.evaluate(CONTRAST_JS, sel)
        assert ratio >= 4.5, (sel, round(ratio, 2))


def test_role_card_not_live_announced(page, site):
    page.goto(site("index.html"))
    assert page.locator(".role-card").get_attribute("aria-live") is None
    assert page.locator(".role-card").get_attribute("aria-hidden") == "true"
    sr = page.locator(".role-wrap .visually-hidden").inner_text()
    for r in ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]:
        assert r in sr
