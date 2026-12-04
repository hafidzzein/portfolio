"""Field pages: render from data, nav state, back links, theme carry-over, no-GSAP fallback."""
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
    assert "Back to the doors" in backs.first.inner_text()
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
    ("finance", "Bloomberg Market Concepts", "https://portal.bloombergforeducation.com/certificates/7K5mju3XaqJsU9jqVf8KZgEL"),
    ("data", "Intermediate SQL", "https://www.datacamp.com/completed/statement-of-accomplishment/course/2328a1ef360749b0dbf7964e088eff20e18b97c3"),
    ("audit-ai", "Introduction to Financial Accounting", "https://www.coursera.org/account/accomplishments/verify/EOB0P9RS8HCZ"),
])
def test_certificate_cards_link_to_verification(page, site, fid, title, url):
    page.goto(site(fid + ".html"))
    card = page.locator(".item-card", has=page.locator("h3", has_text=title))
    link = card.locator("a.cred-link")
    assert link.get_attribute("href") == url
    assert link.get_attribute("target") == "_blank"
    assert link.get_attribute("aria-label") == "Verify credential: " + title
    assert page.locator(".item-card .ph").count() == 0


@pytest.mark.parametrize("fid,n_images", [("finance", 6), ("data", 13), ("audit-ai", 12)])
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


def test_theme_carries_to_field_page(page, site):
    page.goto(site("index.html"))
    page.locator(".lamp-cord").click()
    page.wait_for_function("document.documentElement.dataset.theme === 'light'", timeout=3000)
    page.goto(site("finance.html"))
    assert page.evaluate("document.documentElement.dataset.theme") == "light"
    assert page.locator(".lamp-cord").count() == 1


def test_field_page_no_gsap(offline_page, site):
    p = offline_page
    p.goto(site("leadership.html"))
    cards = p.locator(".item-card, .project-card")
    assert cards.count() == 5
    assert p.evaluate("[...document.querySelectorAll('.item-card, .project-card')].every(c => getComputedStyle(c).opacity === '1')")
    for i in range(cards.count()):
        cards.nth(i).scroll_into_view_if_needed()
        assert cards.nth(i).is_visible()
