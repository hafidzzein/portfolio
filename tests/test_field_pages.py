"""Field pages: render from data, nav state, back links, theme carry-over, no-GSAP fallback."""
import datetime
import re

import pytest

FIELDS = [("finance", "Finance", 10), ("data", "Data", 14), ("audit-ai", "Audit & AI", 13), ("leadership", "Leadership", 5)]


@pytest.mark.parametrize("fid,label,n_items", FIELDS)
def test_each_field_page_renders(page, site, fid, label, n_items):
    page.goto(site(fid + ".html"))
    assert page.locator("main h1").inner_text().strip() == label
    assert page.locator("[data-item]").count() == n_items
    assert page.locator(".nav-links a[aria-current='page']").inner_text().strip() == label
    backs = page.locator("a.back-to-doors")
    assert backs.count() == 2
    assert backs.first.get_attribute("href") == "index.html#doors"
    assert "Back to the rooms" in backs.first.inner_text()
    assert "door" not in page.locator("main").inner_text().lower()
    page.wait_for_timeout(300)
    assert page.console_errors == []


def test_data_page_sql_project(page, site):
    page.goto(site("data.html"))
    card = page.locator(".project-card", has_text="Student Mental Health Analysis")
    assert "−0.54" in card.inner_text()
    assert card.locator('a[href="https://github.com/hafidzzein/student-mental-health-sql"]').count() == 1


def test_audit_page_has_no_unproven_project(page, site):
    page.goto(site("audit-ai.html"))
    assert page.locator(".project-card").count() == 0
    assert page.locator("main .ph").count() == 0
    assert "ClearAudit" not in page.locator("body").inner_text()


def test_sql_lab_tabs_show_readme_numbers(page, site):
    page.goto(site("data.html"))
    lab = page.locator(".project-card .sql-lab")
    tabs = lab.locator("[role=tab]")
    assert tabs.count() == 4 and tabs.first.get_attribute("aria-selected") == "true"
    assert lab.locator(".sql-row .val").all_inner_texts() == ["72.80", "77.67", "78.00", "87.71"]
    tabs.nth(3).click()
    assert lab.locator(".sql-row .val").all_inner_texts() == ["−0.54", "+0.41"]
    page.wait_for_function("document.querySelector('.sql-code').textContent.includes('CORR(todep, tosc)')")
    assert page.locator(".project-card img").count() == 0


def test_sql_lab_fast_switch_ends_on_last_query(page, site):
    page.goto(site("data.html"))
    tabs = page.locator(".sql-lab [role=tab]")
    tabs.nth(1).click(); tabs.nth(2).click()
    page.wait_for_timeout(1800)
    assert page.locator(".sql-code").text_content().strip().endswith("ORDER BY average_as DESC;")
    assert "inter_dom IN ('Inter', 'Dom')" not in page.locator(".sql-code").text_content()


def test_sql_lab_keyboard_and_reduced_motion(reduced_page, site):
    p = reduced_page
    p.goto(site("data.html"))
    p.locator(".sql-lab [role=tab]").first.focus()
    p.keyboard.press("ArrowRight")
    assert p.locator(".sql-lab [role=tab]").nth(1).get_attribute("aria-selected") == "true"
    assert p.locator(".sql-code").text_content().strip().endswith("GROUP BY inter_dom;")  # full text at once


SQL_OF = "i => PF.lib.fieldById(PORTFOLIO, 'data').items[0].lab[i].sql"
# Bar edges as percentages of their track, measured from the rendered boxes.
BARS = """() => [...document.querySelectorAll('.sql-row')].map(row => {
  const t = row.querySelector('.track').getBoundingClientRect(), f = row.querySelector('.fill').getBoundingClientRect();
  return [(f.left - t.left) / t.width * 100, (f.right - t.left) / t.width * 100];
})"""
TAKEAWAY_OPACITY = "getComputedStyle(document.querySelector('.sql-takeaway')).opacity"


def assert_edges(got, want):
    assert len(got) == len(want), got
    for g, w in zip(got, want):
        assert abs(g[0] - w[0]) < 0.5 and abs(g[1] - w[1]) < 0.5, (got, want)


@pytest.mark.parametrize("fixture", ["reduced_page", "offline_page"])
def test_sql_lab_final_state_without_animation(request, site, fixture):
    p = request.getfixturevalue(fixture)
    p.goto(site("data.html"))
    p.locator(".sql-lab [role=tab]").first.wait_for()
    assert p.locator(".sql-code").text_content() == p.evaluate(SQL_OF, 0)
    assert p.evaluate(TAKEAWAY_OPACITY) == "1"
    assert "5+ years" in p.locator(".sql-note").inner_text()
    assert_edges(p.evaluate(BARS), [(0, 72.80), (0, 77.67), (0, 78.00), (0, 87.71)])  # bars start at zero
    p.locator(".sql-lab [role=tab]").nth(3).click()
    assert p.locator(".sql-code").text_content() == p.evaluate(SQL_OF, 3)
    assert p.evaluate(TAKEAWAY_OPACITY) == "1"
    assert "Correlation, not causation" in p.locator(".sql-takeaway").inner_text()
    assert_edges(p.evaluate(BARS), [(23, 50), (50, 70.5)])  # both grow away from the zero line
    zero = p.evaluate("""() => [...document.querySelectorAll('.sql-row .zero')].map(z => {
      const t = z.parentElement.getBoundingClientRect(), r = z.getBoundingClientRect();
      return (r.left + r.width / 2 - t.left) / t.width * 100;
    })""")
    assert len(zero) == 2 and all(abs(z - 50) < 0.5 for z in zero), zero


def test_sql_lab_types_the_query_then_shows_the_result(page, site):
    page.goto(site("data.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    third = page.evaluate(SQL_OF, 2)
    # Click and read inside the page, so slow round trips cannot miss the typing.
    early = page.evaluate("""() => new Promise(done => {
      const t0 = performance.now(), code = document.querySelector('.sql-code');
      document.querySelectorAll('.sql-lab [role=tab]')[2].click();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const first = { text: code.textContent, takeaway: getComputedStyle(document.querySelector('.sql-takeaway')).opacity,
                        height: code.offsetHeight };
        (function wait() {
          if (document.querySelector('.sql-lab.is-running')) return requestAnimationFrame(wait);
          done(Object.assign(first, { ms: performance.now() - t0, endHeight: code.offsetHeight }));
        })();
      }));
    })""")
    assert len(early["text"]) < len(third) and third.startswith(early["text"]), early
    assert early["takeaway"] == "0", early
    assert early["ms"] < 1500, early
    assert early["height"] == early["endHeight"], early  # the box does not grow while it fills
    assert page.locator(".sql-code").text_content() == third
    page.wait_for_function(TAKEAWAY_OPACITY + " === '1'")
    page.wait_for_timeout(500)
    assert_edges(page.evaluate(BARS), [(0, 76.65), (0, 75.45), (0, 72.00)])


def test_sql_lab_switch_mid_typing_never_mixes_queries(page, site):
    page.goto(site("data.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    last = page.evaluate(SQL_OF, 3)
    # Longest query first, the shortest one while it still types: a loop left running would write over it.
    seen = page.evaluate("""() => new Promise(done => {
      const tabs = document.querySelectorAll('.sql-lab [role=tab]'), code = document.querySelector('.sql-code'), seen = [];
      tabs[0].click();
      setTimeout(() => {
        tabs[3].click();
        const t0 = performance.now();
        (function sample() {
          seen.push(code.textContent);
          performance.now() - t0 < 1600 ? requestAnimationFrame(sample) : done(seen);
        })();
      }, 50);
    })""")
    mixed = [text for text in seen if not last.startswith(text)]
    assert mixed == [], mixed[:3]
    assert seen[-1] == last


def test_sql_lab_arrow_keys_wrap_and_move_focus(page, site):
    page.goto(site("data.html"))
    tabs = page.locator(".sql-lab [role=tab]")
    tabs.first.focus()
    page.keyboard.press("ArrowLeft")
    state = """() => [...document.querySelectorAll('.sql-lab [role=tab]')].map(t =>
      [t.getAttribute('aria-selected'), t.tabIndex, t === document.activeElement])"""
    off = ["false", -1, False]
    assert page.evaluate(state) == [off, off, off, ["true", 0, True]]
    page.keyboard.press("ArrowRight")
    assert page.evaluate(state) == [["true", 0, True], off, off, off]
    panel = page.locator(".sql-lab [role=tabpanel]")
    assert panel.get_attribute("aria-labelledby") == tabs.first.get_attribute("id")
    assert tabs.first.get_attribute("aria-controls") == panel.get_attribute("id")


def test_sql_lab_tab_switch_remeasures_scroll_triggers(page, site):
    page.set_viewport_size({"width": 375, "height": 800})
    page.goto(site("data.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    measure = """() => ({ lab: document.querySelector('.sql-lab').offsetHeight,
      start: ScrollTrigger.getAll().find(s => s.trigger === [...document.querySelectorAll('.item-card')].pop()).start })"""
    before = page.evaluate(measure)
    page.locator(".sql-lab [role=tab]").nth(3).click()
    after = page.evaluate(measure)
    moved = after["lab"] - before["lab"]
    assert moved < -20, (before, after)
    assert abs((after["start"] - before["start"]) - moved) <= 2, (before, after)


@pytest.mark.parametrize("width", [375, 1280])
def test_sql_lab_fits_the_screen(reduced_page, site, width):
    p = reduced_page
    p.set_viewport_size({"width": width, "height": 800})
    p.goto(site("data.html"))
    tabs = p.locator(".sql-lab [role=tab]")
    for i in range(4):
        tabs.nth(i).click()
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), i
        spill = p.evaluate("""() => {
          const card = document.querySelector('.project-card').getBoundingClientRect();
          return [...document.querySelectorAll('.sql-panel *')].filter(el => {
            const r = el.getBoundingClientRect();
            return r.left < card.left - 1 || r.right > card.right + 1 || (el.matches('.lbl, .val, .sql-code, .sql-takeaway') && el.scrollWidth > el.clientWidth + 1 && el.clientWidth);
          }).map(el => el.className);
        }""")
        assert spill == [], (i, spill)
    assert p.console_errors == []


@pytest.mark.parametrize("fid,title,url", [
    ("data", "Intermediate SQL", "https://www.datacamp.com/completed/statement-of-accomplishment/course/2328a1ef360749b0dbf7964e088eff20e18b97c3"),
])
def test_certificate_cards_link_to_verification(page, site, fid, title, url):
    page.goto(site(fid + ".html"))
    card = page.locator(".item-card", has=page.locator("h3", has_text=title))
    link = card.locator("a.cred-link")
    assert link.get_attribute("href") == url
    assert link.get_attribute("target") == "_blank"
    assert link.get_attribute("aria-label") == "Verify credential: " + title
    assert page.locator(".item-card .ph").count() == 0


@pytest.mark.parametrize("fid,n_images", [("data", 13)])
def test_certificate_images_load_uncropped(page, site, fid, n_images):
    page.goto(site(fid + ".html"))
    imgs = page.locator(".item-card img.item-img")
    assert imgs.count() == n_images
    for i in range(n_images):
        img = imgs.nth(i)
        img.scroll_into_view_if_needed()
        page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
        assert img.evaluate("el => getComputedStyle(el).objectFit") == "contain"


# Opens the dialog while the opener does not hold focus, so only openDetail itself can send focus there.
OPEN_DETAIL = """() => {
  const item = PF.lib.fieldById(PORTFOLIO, 'audit-ai').items.find(i => i.kind === 'cert');
  const opener = document.createElement('button');
  opener.id = 'opener';
  opener.textContent = 'open';
  document.getElementById('field').prepend(opener);
  document.activeElement.blur();
  PF.rooms.openDetail(item, opener);
}"""


@pytest.mark.parametrize("how", ["escape", "button", "outside"])
def test_detail_dialog_closes_and_returns_focus(page, site, how):
    page.goto(site("audit-ai.html"))
    page.evaluate(OPEN_DETAIL)
    dlg = page.locator("dialog.room-detail[open]")
    assert dlg.count() == 1
    dlg.locator("h3").click()  # a click inside the dialog keeps it open
    box = dlg.bounding_box()
    page.mouse.click(box["x"] + 4, box["y"] + box["height"] / 2)
    assert dlg.count() == 1
    assert box["width"] <= 720
    assert dlg.locator("img.item-img").evaluate("el => getComputedStyle(el).objectFit") == "contain"
    if how == "escape":
        page.keyboard.press("Escape")
    elif how == "button":
        dlg.locator("button.detail-close").click()
    else:
        page.mouse.click(5, 5)
    page.wait_for_function("document.activeElement && document.activeElement.id === 'opener'")
    assert dlg.count() == 0
    assert page.console_errors == []


def test_audit_workpapers_stamp_and_open(page, site):
    page.goto(site("audit-ai.html"))
    papers = page.locator(".workpapers .paper")
    assert papers.count() == 13
    assert papers.first.locator(".ref").inner_text() == "WP-01"
    tax = papers.filter(has_text="Taxation Basics")
    assert tax.locator(".stamp").inner_text() == "ON FILE"
    page.keyboard.press("End")
    page.wait_for_function("document.querySelector('.vouched-count').textContent === '13'", timeout=4000)
    assert page.locator(".paper.stamped").count() == 13
    opener = papers.filter(has_text="Introduction to Financial Accounting")
    opener.click()
    dlg = page.locator("dialog.room-detail[open]")
    assert dlg.locator("a.cred-link").get_attribute("href") == "https://www.coursera.org/account/accomplishments/verify/EOB0P9RS8HCZ"
    page.keyboard.press("Escape")
    assert page.locator("dialog.room-detail[open]").count() == 0
    assert opener.evaluate("el => el === document.activeElement")


def test_audit_workpapers_without_gsap(offline_page, site):
    offline_page.goto(site("audit-ai.html"))
    assert offline_page.locator(".paper.stamped").count() == 13
    assert offline_page.locator(".vouched-count").inner_text() == "13"


def test_audit_workpaper_dialogs_show_certificate_images(page, site):
    page.goto(site("audit-ai.html"))
    papers = page.locator(".workpapers .paper")
    papers.first.wait_for()
    assert papers.count() == 13
    shown = []
    for i in range(13):
        title = papers.nth(i).locator(".wp-title").inner_text()
        papers.nth(i).click()
        dlg = page.locator("dialog.room-detail[open]")
        assert dlg.locator("h3").inner_text() == title
        img = dlg.locator("img.item-img")
        if title.startswith("Taxation Basics"):
            assert img.count() == 0 and dlg.locator("a.cred-link").count() == 0
        else:
            assert img.count() == 1, title
            page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
            assert img.evaluate("el => getComputedStyle(el).objectFit") == "contain", title
            shown.append(img.get_attribute("src"))
        dlg.locator("button.detail-close").click()
        assert dlg.count() == 0
    assert len(shown) == 12 and len(set(shown)) == 12, shown


PAPER_COLOURS = """() => [...document.querySelectorAll('.workpapers .paper')].map(p => ({
  paper: getComputedStyle(p).backgroundColor,
  text: ['.ref', '.wp-title', '.wp-meta', '.stamp'].map(s => getComputedStyle(p.querySelector(s)).color)
}))"""


def luminance(rgb):
    channels = [int(v) / 255 for v in re.findall(r"\d+", rgb)[:3]]
    r, g, b = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in channels]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def test_audit_workpapers_stay_dark_on_paper_in_light_theme(page, site):
    page.goto(site("audit-ai.html"))
    page.locator(".workpapers .paper").first.wait_for()
    in_dark_theme = page.evaluate(PAPER_COLOURS)
    page.evaluate("localStorage.setItem('pf-theme', 'light')")
    page.reload()
    page.locator(".workpapers .paper").first.wait_for()
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
    in_light_theme = page.evaluate(PAPER_COLOURS)
    assert len(in_light_theme) == 13
    assert in_light_theme == in_dark_theme  # paper and ink do not follow the theme
    for p in in_light_theme:
        paper = luminance(p["paper"])
        assert paper > 0.7, p
        for ink in p["text"]:
            assert (paper + 0.05) / (luminance(ink) + 0.05) >= 4.5, (ink, p["paper"])


def test_theme_carries_to_field_page(page, site):
    page.goto(site("index.html"))
    page.locator(".theme-switch").click()
    page.wait_for_function("document.documentElement.dataset.theme === 'light'", timeout=3000)
    page.goto(site("finance.html"))
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
    assert page.locator(".theme-switch").count() == 1


def test_field_page_no_gsap(offline_page, site):
    p = offline_page
    p.goto(site("leadership.html"))
    cards = p.locator(".g-bar, .project-card")
    assert cards.count() == 5
    assert p.evaluate("[...document.querySelectorAll('.g-bar, .project-card')].every(c => getComputedStyle(c).opacity === '1')")
    for i in range(cards.count()):
        cards.nth(i).scroll_into_view_if_needed()
        assert cards.nth(i).is_visible()


# ---------- Finance: terminal board ----------
def test_finance_terminal_keys_show_cert(page, site):
    page.goto(site("finance.html"))
    keys = page.locator(".terminal .term-key")
    assert [k.split()[0] for k in keys.all_inner_texts()] == ["BMC", "BSA", "ESG", "BFF", "CORP", "STRT"]
    assert keys.first.get_attribute("aria-pressed") == "true"
    keys.nth(3).click()
    d = page.locator(".term-detail")
    assert "Bloomberg Finance Fundamentals" in d.inner_text()
    assert d.locator("a.cred-link").get_attribute("href") == "https://portal.bloombergforeducation.com/certificates/vjT5WKA9YKr3rrbWWyVUT17j"
    img = d.locator("img.item-img")
    page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
    assert page.locator(".term-log li").count() == 4
    assert page.locator(".item-card").count() == 0
    assert "logo" not in page.locator(".terminal").inner_html().lower()


def test_finance_terminal_stays_dark_in_light_theme(page, site):
    page.goto(site("finance.html"))
    page.evaluate("localStorage.setItem('pf-theme','light')"); page.reload()
    bg = page.locator(".terminal").evaluate("el => getComputedStyle(el).backgroundColor")
    r, g, b = [int(x) for x in bg[bg.index("(") + 1:bg.index(")")].split(",")[:3]]
    assert max(r, g, b) < 40
    # the light theme's dark gold would vanish on the black panel
    ink = page.locator(".term-detail a.cred-link").evaluate("el => getComputedStyle(el).color")
    assert max(int(x) for x in ink[ink.index("(") + 1:ink.index(")")].split(",")[:3]) > 180, ink


def test_finance_terminal_header_and_first_credential(page, site):
    page.goto(site("finance.html"))
    term = page.locator(".terminal")
    assert term.locator(".term-bar span").first.inner_text().strip() == "ZEIN · FINANCE"
    assert re.fullmatch(r"SEMARANG \d\d:\d\d WIB", term.locator(".term-clock").inner_text().strip())
    assert " ".join(term.locator(".term-cmd").inner_text().split()) == "> CREDENTIALS GO"
    d = term.locator(".term-detail")
    assert d.locator(".term-big").inner_text().strip() == "BMC <GO>"
    assert d.locator("dt").all_inner_texts() == ["NAME", "ISSUER", "ISSUED", "SCOPE", "STATUS"]
    assert d.locator("dd").all_inner_texts() == [
        "Bloomberg Market Concepts", "Bloomberg", "Sep 2026",
        "Macroeconomic indicators, global economic dynamics and the main asset classes.", "CERTIFIED"]
    link = d.locator("a.cred-link")
    assert link.get_attribute("href") == "https://portal.bloombergforeducation.com/certificates/7K5mju3XaqJsU9jqVf8KZgEL"
    assert link.get_attribute("target") == "_blank"
    assert link.get_attribute("aria-label") == "Verify credential: Bloomberg Market Concepts"
    assert page.locator(".field-section > h2").all_inner_texts() == ["Certificates"]
    assert page.console_errors == []


def test_finance_terminal_certificate_images_load_uncropped(page, site):
    page.goto(site("finance.html"))
    keys = page.locator(".term-key")
    assert keys.count() == 6
    seen = set()
    for i in range(6):
        keys.nth(i).click()
        assert page.locator(".term-key[aria-pressed='true']").count() == 1
        assert keys.nth(i).get_attribute("aria-pressed") == "true"
        img = page.locator(".term-detail img.item-img")
        img.scroll_into_view_if_needed()
        page.wait_for_function("el => el.complete && el.naturalWidth > 0", arg=img.element_handle())
        assert img.get_attribute("loading") == "lazy"
        assert img.evaluate("el => getComputedStyle(el).objectFit") == "contain"
        seen.add(img.get_attribute("src"))
    assert len(seen) == 6


def test_finance_terminal_arrow_keys(page, site):
    page.goto(site("finance.html"))
    keys = page.locator(".term-key")
    big = page.locator(".term-detail .term-big")
    keys.first.focus()
    for press, i, code in [("ArrowDown", 1, "BSA"), ("ArrowDown", 2, "ESG"), ("ArrowUp", 1, "BSA"),
                           ("ArrowUp", 0, "BMC"), ("ArrowUp", 5, "STRT"), ("ArrowDown", 0, "BMC")]:
        page.keyboard.press(press)
        assert keys.nth(i).evaluate("el => el === document.activeElement"), (press, i)
        assert keys.nth(i).get_attribute("aria-pressed") == "true"
        assert page.locator(".term-key[aria-pressed='true']").count() == 1
        assert big.inner_text().strip() == code + " <GO>"
    # the arrows move between keys without also scrolling the page
    page.evaluate("""() => { window.__prevented = null;
      document.addEventListener('keydown', e => { window.__prevented = e.defaultPrevented; }); }""")
    page.keyboard.press("ArrowDown")
    assert page.evaluate("window.__prevented") is True


def test_finance_terminal_clock_ticks(page, site):
    page.clock.install(time=datetime.datetime(2026, 12, 4, 1, 0, 0, tzinfo=datetime.timezone.utc))
    page.goto(site("finance.html"))
    clock = page.locator(".term-clock")
    clock.wait_for()
    assert clock.inner_text().strip() == "SEMARANG 08:00 WIB"
    page.clock.fast_forward(90000)
    page.wait_for_function("document.querySelector('.term-clock').textContent === 'SEMARANG 08:01 WIB'")


ROLES = [
    "May 2026 · Bloomberg Training · FEB Universitas Diponegoro",
    "Mar 2026 – May 2026 · Bloomberg Terminal Training · FEB Universitas Diponegoro",
    "Nov 2025 – Mar 2026 · Bootcamp Participant · Technical Analysis Basic · Bloomberg Lab, FEB UNDIP",
    "Sep 2025 – Mar 2026 · Bloomberg Lab Workshop · FEB Universitas Diponegoro",
]
TRACK = "el => { const s = getComputedStyle(el); return [s.animationName, s.animationPlayState]; }"


def test_finance_ticker_runs_and_pauses(page, site):
    page.goto(site("finance.html"))
    ticker = page.locator(".term-ticker")
    assert ticker.get_attribute("aria-hidden") == "true"
    for role in ROLES:
        assert role in ticker.text_content()
    log = page.locator("ul.term-log.visually-hidden li[data-item]")
    assert log.count() == 4
    for i, role in enumerate(ROLES):
        assert log.nth(i).text_content().startswith(role)
    assert "Islamic finance instruments" in log.nth(1).text_content()  # the topics stay readable
    track = page.locator(".term-track")
    ticker.scroll_into_view_if_needed()
    page.mouse.move(0, 0)
    name, state = track.evaluate(TRACK)
    assert name != "none" and state == "running"
    ticker.hover()
    assert track.evaluate(TRACK)[1] == "paused"
    page.mouse.move(0, 0)
    assert track.evaluate(TRACK)[1] == "running"
    page.locator(".term-key").nth(2).focus()
    assert track.evaluate(TRACK)[1] == "paused"


@pytest.mark.parametrize("fixture", ["reduced_page", "offline_page"])
def test_finance_ticker_static_without_animation(request, site, fixture):
    p = request.getfixturevalue(fixture)
    p.goto(site("finance.html"))
    track = p.locator(".term-track")
    assert track.evaluate(TRACK)[0] == "none"
    assert track.locator(".tick-item").count() == 4  # no second copy for a loop
    box = p.locator(".term-ticker").bounding_box()
    for i, role in enumerate(ROLES):  # every role is on screen at once, wrapped inside the panel
        item = track.locator(".tick-item").nth(i)
        assert role in item.text_content()
        b = item.bounding_box()
        assert b["x"] >= box["x"] - 1 and b["x"] + b["width"] <= box["x"] + box["width"] + 1
    p.locator(".term-key").nth(1).click()
    assert "Bloomberg Spreadsheet Analysis" in p.locator(".term-detail").inner_text()


def test_finance_terminal_fits_375px(page, site):
    page.set_viewport_size({"width": 375, "height": 812})
    page.goto(site("finance.html"))
    keys = page.locator(".term-key")
    assert keys.count() == 6
    for i in range(6):
        keys.nth(i).click()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        # the panel clips its overflow, so also check that nothing inside it is cut off
        assert page.evaluate("""() => { const t = document.querySelector('.terminal').getBoundingClientRect();
          return [...document.querySelectorAll('.term-bar > span, .term-cmd, .term-key, .term-key *, .term-detail *')]
            .every(el => { const r = el.getBoundingClientRect(); return r.left >= t.left - 1 && r.right <= t.right + 1; }); }""")
    list_box = page.locator(".term-keys").bounding_box()
    assert page.locator(".term-detail").bounding_box()["y"] >= list_box["y"] + list_box["height"] - 1


def test_finance_terminal_escapes_data(page, site):
    page.goto(site("finance.html"))
    injected = page.evaluate("""() => {
      const evil = '"><img src=x onerror="window.__xss=1">';
      const cert = { kind: 'cert', title: 'T' + evil, org: 'O' + evil, date: 'D' + evil, desc: 'S' + evil, tags: [],
                     link: 'https://x.test/' + evil, image: { src: 'a.png' + evil, alt: 'A' + evil }, code: 'C' + evil };
      const role = { kind: 'role', title: 'R' + evil, org: 'RO' + evil, date: 'RD' + evil, desc: 'RS' + evil, tags: [] };
      const field = { id: 'finance', label: 'L' + evil, doorColor: 'red' + evil,
                      display: { certs: 'terminal', roles: 'ticker' }, items: [cert, role] };
      const host = document.createElement('div');
      host.innerHTML = PF.rooms.render('terminal', field, [cert]);
      PF.rooms.wire('terminal', host, field, [cert]);
      return [!!host.querySelector('.terminal'), host.querySelectorAll('img[onerror]').length];
    }""")
    assert injected == [True, 0]


def test_leadership_gantt_counts_overlapping_roles(page, site):
    page.goto(site("leadership.html"))
    assert page.locator(".gantt .g-bar").count() == 5
    assert page.locator(".g-months span").all_inner_texts() == ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
    scrub = page.locator("input.gantt-scrub")
    for month, text in [(2, "Apr 2025 · 3 roles at once"), (7, "Sep 2025 · 3 roles at once"), (5, "Jul 2025 · 1 role")]:
        scrub.evaluate("(el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }", month)
        assert page.locator(".gantt-read").inner_text() == text
    page.locator(".g-bar").nth(0).click()
    assert "Feb 2025 – Nov 2025" in page.locator(".gantt-detail").inner_text()


GANTT_MONTH_IS = "v => document.querySelector('input.gantt-scrub').value === v"


def open_gantt_with_animation(page, site):
    page.goto(site("leadership.html"))
    page.wait_for_function("document.documentElement.classList.contains('anim')")
    return page.locator("input.gantt-scrub")


def jump_into_gantt_scroll(page, share):
    """Scroll to the given share of the chart's scrub range."""
    page.evaluate("""p => {
      const st = ScrollTrigger.getAll().find(s => s.trigger && s.trigger.classList.contains('g-chart'));
      PF.jumpTo(st.start + p * (st.end - st.start));
    }""", share)


def choose_month(scrub, month):
    scrub.evaluate("(el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }", month)


def test_gantt_playhead_follows_scroll_on_desktop(page, site):
    scrub = open_gantt_with_animation(page, site)
    assert scrub.input_value() == "0"  # the top of the page is already the first month: no rewind on the first scroll
    assert page.locator(".gantt-read").inner_text() == "Feb 2025 · 1 role"
    for share, month, text in [(0.35, "3", "May 2025 · 2 roles at once"), (1, "9", "Nov 2025 · 2 roles at once"),
                               (0, "0", "Feb 2025 · 1 role")]:
        jump_into_gantt_scroll(page, share)
        page.wait_for_function(GANTT_MONTH_IS, arg=month)
        assert page.locator(".gantt-read").inner_text() == text
    assert page.console_errors == []


def test_gantt_shows_the_month_of_the_scroll_position_after_reload_and_refresh(page, site):
    scrub = open_gantt_with_animation(page, site)
    jump_into_gantt_scroll(page, 0.35)
    page.wait_for_function(GANTT_MONTH_IS, arg="3")
    page.wait_for_timeout(300)
    page.reload()
    page.wait_for_function("document.documentElement.classList.contains('anim') && scrollY > 100")  # position restored
    page.wait_for_timeout(600)
    assert scrub.input_value() == "3"
    page.evaluate("ScrollTrigger.refresh()")
    page.wait_for_timeout(300)
    assert scrub.input_value() == "3"
    choose_month(scrub, 7)
    page.evaluate("ScrollTrigger.refresh()")  # a re-measure without scrolling leaves the visitor's choice alone
    page.wait_for_timeout(300)
    assert scrub.input_value() == "7"


@pytest.mark.parametrize("width,height", [(1440, 1700), (2560, 1440)])  # no scroll at all; only about 17px of it
def test_gantt_without_enough_scroll_distance_stays_on_the_last_month(page, site, width, height):
    page.set_viewport_size({"width": width, "height": height})
    scrub = open_gantt_with_animation(page, site)
    page.wait_for_timeout(600)
    assert scrub.input_value() == "9"
    assert page.locator(".gantt-read").inner_text() == "Nov 2025 · 2 roles at once"
    for y in (5000, 0):
        page.evaluate("y => PF.jumpTo(y)", y)
        page.wait_for_timeout(300)
        assert scrub.input_value() == "9"
    choose_month(scrub, 2)
    for y in (5000, 0):
        page.evaluate("y => PF.jumpTo(y)", y)
        page.wait_for_timeout(300)
        assert scrub.input_value() == "2"  # the slider works and scrolling does not take it back


def test_gantt_scroll_scrub_turns_on_and_off_with_the_window(page, site):
    page.set_viewport_size({"width": 1440, "height": 1700})
    scrub = open_gantt_with_animation(page, site)
    assert scrub.input_value() == "9"
    for width, height, month in [(1440, 900, "0"), (1440, 1700, "9"), (1440, 900, "0"), (700, 900, "9")]:
        page.set_viewport_size({"width": width, "height": height})
        page.wait_for_function(GANTT_MONTH_IS, arg=month)
    assert page.console_errors == []


@pytest.mark.parametrize("fixture", ["reduced_page", "mobile_page", "offline_page"])
def test_gantt_without_scroll_scrub_stays_on_the_last_month(request, site, fixture):
    p = request.getfixturevalue(fixture)
    p.goto(site("leadership.html"))
    p.wait_for_timeout(1200)
    p.evaluate("window.scrollTo({top: 200, behavior: 'instant'})")
    p.wait_for_timeout(400)
    assert p.locator("input.gantt-scrub").input_value() == "9"
    assert p.locator(".gantt-read").inner_text() == "Nov 2025 · 2 roles at once"
    assert p.locator(".g-bar.on").count() == 2


@pytest.mark.parametrize("fid", ["finance", "data", "audit-ai", "leadership"])
def test_no_horizontal_scroll_on_small_phone(mobile_page, site, fid):
    mobile_page.set_viewport_size({"width": 375, "height": 812})
    mobile_page.goto(site(fid + ".html"))
    mobile_page.wait_for_timeout(400)
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
