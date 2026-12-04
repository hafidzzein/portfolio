"""Regression tests for findings from the final whole-branch review."""

ANIM = "document.documentElement.classList.contains('anim')"


def test_bfcache_restore_clears_door_zoom(page, site):
    """Back button restores the page from bfcache: no veil, no zoomed door."""
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.evaluate("PF.navigate = h => { window.__nav = h; }")
    page.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(500)
    page.locator('#doors a.door[data-field="finance"]').click()
    page.wait_for_function("window.__nav === 'finance.html'", timeout=3000)
    assert page.locator(".door-veil").count() == 1
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))")
    page.wait_for_timeout(100)
    assert page.locator(".door-veil").count() == 0
    assert page.locator(".door.zooming").count() == 0
    t = page.evaluate("getComputedStyle(document.querySelector('#doors a.door[data-field=\"finance\"]')).transform")
    assert t in ("none", "matrix(1, 0, 0, 1, 0, 0)"), t


def test_summary_fits_short_laptop_viewport(_browser, site):
    ctx = _browser.new_context(viewport={"width": 1280, "height": 600})
    page = ctx.new_page()
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.evaluate("document.getElementById('doors').scrollIntoView({block: 'start'})")
    page.wait_for_timeout(800)
    bottoms = page.evaluate("""() => ['.door-summary[data-field=finance]', '.door-slot[data-field=finance] a.door']
        .map(s => document.querySelector(s).getBoundingClientRect().bottom)""")
    h = page.evaluate("innerHeight")
    ctx.close()
    assert all(b <= h for b in bottoms), (bottoms, h)


def test_keyboard_reaches_all_doors(page, site):
    page.goto(site("index.html"))
    page.wait_for_function(ANIM)
    page.locator('#doors a.door[data-field="finance"]').focus()
    seen = ["finance"]
    for _ in range(3):
        page.keyboard.press("Tab")
        seen.append(page.evaluate("document.activeElement.dataset.field || document.activeElement.textContent"))
    assert seen == ["finance", "data", "audit-ai", "leadership"], seen
    page.wait_for_function("document.getElementById('doors').dataset.active === 'leadership'", timeout=3000)


CONTRAST_JS = """sel => {
  const lum = c => { const [r, g, b] = c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number).map(v => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const el = document.querySelector(sel); const cs = getComputedStyle(el);
  let bg = cs.backgroundColor, n = el;
  while ((bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && n.parentElement) { n = n.parentElement; bg = getComputedStyle(n).backgroundColor; }
  if (bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() === '#f3ede2' ? 'rgb(243, 237, 226)' : 'rgb(14, 14, 16)';
  const a = lum(cs.color), b = lum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}"""


def test_light_mode_small_gold_text_contrast(page, site):
    page.goto(site("index.html"))
    page.evaluate("localStorage.setItem('pf-theme', 'light')")
    page.reload()
    for sel in ["#hero .sec-label", ".hero-socials a", "#doors .eyebrow", ".door-count", ".story-when", ".door-open", "#hero .btn-gold"]:
        ratio = page.evaluate(CONTRAST_JS, sel)
        assert ratio >= 4.5, (sel, round(ratio, 2))


def test_role_card_not_live_announced(page, site):
    page.goto(site("index.html"))
    assert page.locator(".role-card").get_attribute("aria-live") is None
    assert page.locator(".role-card").get_attribute("aria-hidden") == "true"
    sr = page.locator(".role-wrap .visually-hidden").inner_text()
    for r in ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]:
        assert r in sr
