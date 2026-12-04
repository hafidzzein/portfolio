# Room Attractions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the uniform card grids behind three doors with one interactive attraction per room (SQL Lab, terminal board, stamped workpapers, EECC Gantt chart), as approved in the design.

**Architecture:** A new `assets/js/rooms.js` exposes `PF.rooms`, one `{ html, wire }` pair per attraction plus a shared detail dialog. `field.js` keeps rendering the page and picks a renderer per section from `field.display` in `data.js`. Styles live in a new `assets/css/rooms.css`. Everything renders a usable final state without GSAP; GSAP only adds motion.

**Tech Stack:** Plain HTML/CSS/JS (classic scripts, `file://` must work), GSAP + ScrollTrigger from CDN, pytest + Playwright, in-browser unit suite `tests/unit/unit.html` (run by `tests/test_unit.py`).

**Spec:** `docs/superpowers/specs/2026-12-04-room-attractions-design.md`

## Global Constraints

- No new libraries, no build step, no Node. Pages opened via `file://` must work (tests do this).
- All content comes from `assets/js/data.js`; renderers only read it. Every data value inserted into HTML goes through `PF.lib.esc` (the unit suite checks escaping).
- Without GSAP (`test_field_page_no_gsap`) or with reduced motion (`PF.animEnabled()` false), every attraction shows its final state at once: full SQL text, all papers stamped, counter full, ticker static, no scrub.
- Site copy stays in English. Numbers in the SQL Lab must equal the README of `hafidzzein/student-mental-health-sql` exactly.
- No Bloomberg logo, no market prices or quotes anywhere in the terminal.
- No verify link to `klc2.kemenkeu.go.id` (it exposes personal data).
- After any change in `assets/js` or `assets/css`: run `python tools/bump_version.py` before running the full suite (`tests/test_asset_version.py` fails otherwise).
- git is not on PATH: use `"/c/Program Files/Git/cmd/git.exe"`. Commit at the end of each task; do not push (the user pushes or asks for it).
- Full suite: `python -m pytest -q` (≈2.5 min). Unit suite alone: `python -m pytest -q tests/test_unit.py`.
- Every element that represents one data item gets the attribute `data-item` (project card, item card, terminal key, terminal log entry, paper, Gantt bar). Page-level item counts use `[data-item]`.

## Review Focus

1. **Long titles on a 375px phone** (e.g. "Accounting Analysis I: The Role of Accounting as an Information System"): no horizontal scroll on any field page. Pinned in Task 6.
2. **Switching SQL tabs while the query is still typing:** the code box ends with exactly the last chosen query, never a mix. Pinned in Task 3.
3. **Closing the detail dialog** with Esc returns focus to the paper or key that opened it; opening another item replaces the content instead of stacking dialogs. Pinned in Task 2.
4. **Light theme:** the terminal panel stays dark and readable; workpaper text stays dark on paper. Pinned in Task 4 and Task 5.
5. **Jumping straight to the page bottom** (End key, anchor) on Audit & AI: every paper still ends up stamped and the counter reads 13 / 13. Pinned in Task 5.

---

### Task 1: Data for the attractions

**Files:**
- Modify: `assets/js/data.js`
- Test: `tests/unit/data.test.js`

**Interfaces:**
- Produces (in `window.PORTFOLIO.fields[]`):
  - `display: { certs: "grid" | "terminal" | "workpapers", roles: "grid" | "ticker" | "gantt" }`, set on every field: finance `{certs:"terminal", roles:"ticker"}`, data `{certs:"grid", roles:"grid"}`, audit-ai `{certs:"workpapers", roles:"grid"}`, leadership `{certs:"grid", roles:"gantt"}`.
  - SQL project gets `lab: Array<{ question, sql, title, note, scale: "0-100" | "-1..1", rows: Array<[label, sub, value:number]>, takeaway }>` (4 entries, spec §5.1 values; `sql` = the README query text).
  - Each finance cert gets `code`: BMC, BSA, ESG, BFF, CORP, STRT (matching titles Market Concepts, Spreadsheet Analysis, ESG, Finance Fundamentals, Corporate Finance, Business Strategy).
  - Each role gets `start` and `end` as `"YYYY-MM"`. Leadership: Secretary EECC 2025-02→2025-11, Equipment Staff Anjangsana Universitas 2025-09→2025-11, Secretary EFEST & EFP 2025-08→2025-09, Secretary Anjangsana Fakultas 2025-04→2025-05, Equipment Coordinator Company Visit 2025-04→2025-04. Finance roles: Bloomberg Training 2026-05→2026-05, Terminal Training 2026-03→2026-05, Bootcamp 2025-11→2026-03, Lab Workshop 2025-09→2026-03.
  - The SQL project keeps its `image` field in this task (Task 3 removes it).

- [ ] **Step 1: Write the failing tests** in `tests/unit/data.test.js`

```js
test("every field declares how its sections display", () => {
  assertEqual(D().fields.map(f => f.display), [
    { certs: "terminal", roles: "ticker" }, { certs: "grid", roles: "grid" },
    { certs: "workpapers", roles: "grid" }, { certs: "grid", roles: "gantt" }]);
});
test("SQL lab numbers equal the project README", () => {
  const lab = PF.lib.fieldById(D(), "data").items.find(i => i.kind === "project").lab;
  assertEqual(lab.map(q => q.scale), ["0-100", "0-100", "0-100", "-1..1"]);
  assertEqual(lab.map(q => q.rows.map(r => r[2])), [[72.80, 77.67, 78.00, 87.71], [75.56, 62.84], [76.65, 75.45, 72.00], [-0.54, 0.41]]);
  assertEqual(lab.map(q => q.rows.map(r => r[1])), [["n = 95", "n = 39", "n = 46", "n = 14"], ["n = 201", "n = 67"], ["n = 91", "n = 85", "n = 25"], ["SCS", "ASISS"]]);
  assert(lab[3].takeaway.includes("Correlation, not causation"), lab[3].takeaway);
  lab.forEach(q => assert(/^SELECT /.test(q.sql) && q.sql.includes("FROM students"), q.question));
});
test("finance certificates have unique terminal codes", () => {
  const codes = PF.lib.fieldById(D(), "finance").items.filter(i => i.kind === "cert").map(i => i.code);
  assertEqual(codes, ["BMC", "BSA", "ESG", "BFF", "CORP", "STRT"]);
});
test("every role has a start and end month, start first", () => {
  D().fields.flatMap(f => f.items).filter(i => i.kind === "role").forEach(r => {
    assert(/^\d{4}-\d{2}$/.test(r.start) && /^\d{4}-\d{2}$/.test(r.end) && r.start <= r.end, r.title);
  });
});
test("no verify link exposes personal data", () => {
  assert(!/klc2\.kemenkeu/.test(JSON.stringify(D())));
});
```

- [ ] **Step 2: Run** `python -m pytest -q tests/test_unit.py` — Expected: FAIL naming the first four tests above (the klc2 test already passes).
- [ ] **Step 3: Add the fields to `data.js`** as listed in Interfaces. `takeaway` copy may be taken from the approved mockup; the fourth must contain "Correlation, not causation". Extend the `cert(...)`/`role(...)` helpers with optional trailing parameters or set the fields after the call; either is fine.
- [ ] **Step 4: Run** `python tools/bump_version.py` then `python -m pytest -q tests/test_unit.py tests/test_data_files.py` — Expected: PASS.
- [ ] **Step 5: Commit** `content: data for room attractions (display, SQL lab, codes, role months)`.

---

### Task 2: Rooms module, section dispatch and detail dialog

**Files:**
- Create: `assets/js/rooms.js`, `assets/css/rooms.css`
- Modify: `assets/js/field.js` (the `grid(...)` call sites and `itemCard`/`projectCard` for `data-item`), the four field HTML pages and `tests/unit/unit.html` (load `rooms.css` after `field.css`, `rooms.js` before `field.js`)
- Test: `tests/unit/render.test.js`, `tests/test_field_pages.py`

**Interfaces:**
- Consumes: `field.display` from Task 1.
- Produces:
  - `PF.rooms.render(kind: "terminal"|"workpapers"|"gantt", field, items) -> string` (HTML of the section body) and `PF.rooms.wire(kind, root: HTMLElement, field, items) -> void`. A section uses a kind only once `PF.rooms` has registered a renderer for it (`PF.rooms.has(kind) -> boolean`); otherwise it renders today's grid. This applies to `"ticker"` too, so Finance keeps its Experience grid until Task 4, and this task ships no visible change.
  - `PF.rooms.openDetail(item, opener: HTMLElement) -> HTMLDialogElement`: one `<dialog class="room-detail">` reused for every call (appended to `body` once). Shows `img.item-img` (if `item.image`), `h3` title, org, date, desc, and `a.cred-link` built exactly like `credHTML` in `field.js` (move `credHTML` to `PF.rooms.credHTML(item) -> string` and reuse it from `field.js`). A `button.detail-close` closes it. On close, focus returns to `opener`.
  - `field.js`: cert section uses `display.certs`, role section uses `display.roles`; `"grid"` keeps today's markup. `"ticker"` renders no separate Experience section (the terminal owns the roles). Section headings stay "Certificates" and "Experience". `.project-card` and `.item-card` get `data-item`.

- [ ] **Step 1: Write the failing tests**

In `render.test.js`:
```js
test("openDetail escapes data and reuses one dialog", () => {
  const item = { kind: "cert", title: "T" + EVIL, org: "O" + EVIL, date: "D", desc: "x" + EVIL, tags: [], link: "https://x.test/" + EVIL, image: { src: "a.png" + EVIL, alt: "A" + EVIL } };
  const btn = document.body.appendChild(document.createElement("button"));
  PF.rooms.openDetail(item, btn); PF.rooms.openDetail(item, btn);
  assertEqual(document.querySelectorAll("dialog.room-detail").length, 1);
  assert(!window.__xss && !document.querySelector("dialog.room-detail img[onerror]"));
  document.querySelector("dialog.room-detail").close();
});
```
In `tests/test_field_pages.py`, replace the count in `test_each_field_page_renders` with `assert page.locator("[data-item]").count() == n_items` (values unchanged: 10, 14, 13, 5).

- [ ] **Step 2: Run** `python -m pytest -q tests/test_unit.py tests/test_field_pages.py` — Expected: FAIL (`PF.rooms` undefined; no `[data-item]`).
- [ ] **Step 3: Implement** `rooms.js`, `rooms.css` (dialog styles: max-width 720px, image `object-fit: contain`, backdrop dim), the `field.js` dispatch, and the script/link tags.
- [ ] **Step 4: Run** `python tools/bump_version.py` then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: rooms module, section dispatch and shared detail dialog`.

---

### Task 3: Data · SQL Lab

**Files:**
- Modify: `assets/js/rooms.js`, `assets/js/field.js` (`projectCard`: when `it.lab`, render the lab instead of `.monitor`), `assets/css/rooms.css`, `assets/js/data.js` (remove the project `image`)
- Delete: `assets/img/sql-mental-health.svg`
- Test: `tests/test_field_pages.py` (replace `test_sql_project_chart_loads`)

**Interfaces:**
- Consumes: `project.lab` (Task 1).
- Produces: `PF.rooms.sqlLab.html(project) -> string`, `PF.rooms.sqlLab.wire(root) -> void`. Markup: `.sql-lab` containing `[role=tablist]` with 4 `button[role=tab]` (`aria-selected`), `pre.sql-code`, `.sql-title`, `.sql-note`, `.sql-bars` with one `.sql-row` per row (`.lbl`, `.track > .fill`, `.val`), `.sql-takeaway`. Tab 1 selected on load.
- Behaviour: values shown with two decimals; scale "-1..1" shows `−0.54` / `+0.41` with a zero line at 50%; "0-100" bars start at 0. Typing effect only when `PF.animEnabled()`; total under 1.5 s; switching tabs cancels the running typing. ArrowLeft/ArrowRight move between tabs.

- [ ] **Step 1: Write the failing tests**

```python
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
```

- [ ] **Step 2: Run** these three tests — Expected: FAIL (no `.sql-lab`).
- [ ] **Step 3: Implement** the lab, render it from `projectCard` and call `PF.rooms.sqlLab.wire` after `initFieldPage` sets `innerHTML`, remove the project `image` and the SVG file. Delete `test_sql_project_chart_loads`.
- [ ] **Step 4: Run** `python tools/bump_version.py`, then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: SQL Lab replaces the static chart on the Data project`.

---

### Task 4: Finance · terminal board

**Files:**
- Modify: `assets/js/rooms.js`, `assets/css/rooms.css`
- Test: `tests/test_field_pages.py`

**Interfaces:**
- Consumes: `cert.code` and role `start/end` (Task 1), `PF.rooms.credHTML` (Task 2), `PF.lib.formatClock`.
- Produces: kinds `"terminal"` and `"ticker"` for `PF.rooms.render/wire` (`"ticker"` renders nothing on its own; the terminal draws the roles). Markup: `.terminal` with `.term-bar` (text "ZEIN · FINANCE" and `.term-clock` "SEMARANG HH:MM WIB", updated every 30 s), `.term-cmd` ("> CREDENTIALS" + "GO"), `.term-keys` with one `button.term-key[data-item][aria-pressed]` per cert (code + issued date), `.term-detail` (big code + `<GO>`, rows NAME / ISSUER / ISSUED / SCOPE / STATUS "CERTIFIED", `credHTML`, `img.item-img` with `loading="lazy"`), `.term-ticker[aria-hidden=true]` (roles as "DATE · TITLE · ORG"), and `ul.term-log.visually-hidden` with one `li[data-item]` per role. First key pressed on load. ArrowUp/ArrowDown move between keys. Ticker animates only when `PF.animEnabled()`, pauses on hover and focus-within. `.terminal` background stays dark in both themes.

- [ ] **Step 1: Write the failing tests** (and replace the finance rows of the old verify-link and image tests)

```python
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
```

- [ ] **Step 2: Run** them — Expected: FAIL.
- [ ] **Step 3: Implement** the terminal and switch finance from the grid fallback.
- [ ] **Step 4: Run** `python tools/bump_version.py`, then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: terminal board for the Finance room`.

---

### Task 5: Audit & AI · stamped workpapers

**Files:**
- Modify: `assets/js/rooms.js`, `assets/css/rooms.css`
- Test: `tests/test_field_pages.py`

**Interfaces:**
- Consumes: `PF.rooms.openDetail` (Task 2).
- Produces: `kind "workpapers"`. Markup: `.workpapers` with `.ledger-top` ("Workpapers · Audit & AI" and "Vouched `<b class="vouched-count">N</b>` / 13"), then one `button.paper[data-item]` per cert in data order with `.ref` "WP-01"…"WP-13", title, "org · date", `.tick`, `.stamp` (text "VERIFIED" when `item.link`, else "ON FILE"). Stamping adds class `stamped` and increments the count. With `PF.animEnabled()`: ScrollTrigger per paper, `start: "top 90%"`, `once: true`, plus the thud animation. Otherwise all papers start `stamped` and the count starts at 13. Click opens `openDetail(item, paper)`. Papers keep dark text on the paper colour in both themes.

- [ ] **Step 1: Write the failing tests**

```python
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
```

- [ ] **Step 2: Run** them — Expected: FAIL.
- [ ] **Step 3: Implement** the workpapers; replace the audit rows of the old verify-link and image tests with these.
- [ ] **Step 4: Run** `python tools/bump_version.py`, then the full suite — Expected: PASS.
- [ ] **Step 5: Commit** `feat: stamped workpapers for the Audit & AI room`.

---

### Task 6: Leadership · EECC Gantt chart, and phone check

**Files:**
- Modify: `assets/js/rooms.js`, `assets/css/rooms.css`
- Test: `tests/test_field_pages.py` (also update `test_field_page_no_gsap` to count `.g-bar` instead of `.item-card`)

**Interfaces:**
- Consumes: role `start/end` (Task 1).
- Produces: `kind "gantt"`. Months span the earliest `start` to the latest `end` of the roles (Feb–Nov 2025 for current data, 10 columns), computed, not hard-coded. Markup: `.gantt` with `.g-months` labels ("Feb"…"Nov"), one `.g-row` per role (role title + org) containing `button.g-bar[data-item]` positioned by month, a `.g-playhead`, `input.gantt-scrub[type=range]` (`min=0`, `max=months-1`, `aria-label="Month"`, initial value = last month), `.gantt-read[aria-live=polite]` reading "Sep 2025 · 3 roles at once" (singular "1 role"), and `.gantt-detail` (empty until a bar is clicked; then title, org, date text, desc). Bars active in the chosen month get class `on`. On screens ≥768px with `PF.animEnabled()`, a ScrollTrigger scrubs the month while the chart crosses the viewport and keeps the slider in sync.

- [ ] **Step 1: Write the failing tests**

```python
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


@pytest.mark.parametrize("fid", ["finance", "data", "audit-ai", "leadership"])
def test_no_horizontal_scroll_on_small_phone(mobile_page, site, fid):
    mobile_page.set_viewport_size({"width": 375, "height": 812})
    mobile_page.goto(site(fid + ".html"))
    mobile_page.wait_for_timeout(400)
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
```

- [ ] **Step 2: Run** them — Expected: FAIL (no `.gantt`; the phone test may pass for some pages already).
- [ ] **Step 3: Implement** the Gantt chart and fix any overflow the phone test finds in Tasks 3–5 markup (shorten or wrap long titles).
- [ ] **Step 4: Run** `python tools/bump_version.py`, then the full suite — Expected: PASS, no console errors on any page.
- [ ] **Step 5: Commit** `feat: EECC Gantt chart for the Leadership room`.

---

## After the last task

- Open each field page in the browser preview (`.claude/launch.json` server "site") in both themes, desktop and 375px, and look at each attraction once; take one screenshot per room for the user.
- Update `README.md` where it describes certificate cards and the project image (the `display`, `lab`, `code`, `start/end` fields and what each controls).
- Ask the user before pushing.
