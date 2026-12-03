# Portfolio "Midnight Gold" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Ahmad Hafidz Zein's static personal portfolio (dark/gold, 4 "doors", lamp-cord theme switch with ink transition, scroll timeline) that opens by double-clicking `index.html` and deploys to GitHub Pages.

**Architecture:** Plain multi-page static site. All content lives in one global data object (`assets/js/data.js`); classic (non-module) scripts render it into `index.html` and four field pages. Pure logic sits in `assets/js/lib.js` and the theme controller, unit-tested in a browser harness; page behaviour is tested end-to-end with Python Playwright against `file://` URLs.

**Tech Stack:** HTML, CSS, vanilla JS (classic scripts, `window.PF` namespace), GSAP 3.13 + ScrollTrigger from jsDelivr CDN, Google Fonts (Sora + Inter). Tests: Python 3.12 + pytest + Playwright (Chromium, already installed).

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-design.md`. Visual reference: mockup A in `.superpowers/brainstorm/visual-style.html`. Motion reference: `WhatsApp Video 2026-12-03 at 10.14.39 AM.mp4` (doors at about 4–9 s) and `...10.14.40 AM.mp4` (ink).

## Global Constraints

- No build step, no Node, no ES modules, no `fetch()` of local files. Every page must work when opened via `file://`.
- Only third-party JS: `https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js` and `.../ScrollTrigger.min.js`. No WebGL, no Three.js.
- Site language is English. A phone number never appears anywhere.
- Colors: dark bg `#0e0e10`, text `#ece6d8`, gold `#c9a54a`. Light mode: bg `#f3ede2`, text `#1a1712`, gold `#a8822a` (darker for contrast). Doors: finance `#1f3a6b`, data `#4a3d5c`, audit-ai `#5a7a63`, leadership `#a4532a`.
- Field ids and order are fixed: `finance`, `data`, `audit-ai`, `leadership`. Pages: `finance.html`, `data.html`, `audit-ai.html`, `leadership.html`.
- Default theme is `dark`. The localStorage key is `pf-theme`. The theme is set on `<html data-theme="dark|light">`.
- Animations run only when `<html>` has class `anim`. It is added only if `window.gsap` exists and `prefers-reduced-motion` is not `reduce`. CSS may hide elements for entrance animations only under `.anim`.
- Every placeholder is created with `PF.lib.PH(label)` in `data.js` and renders as a dashed box or text with class `ph` and `data-ph-label`.
- Git is not on PATH. Use `$git = "C:\Program Files\Git\cmd\git.exe"` in PowerShell and call `& $git ...`.
- Typography may be refined with the `ui-ux-pro-max` skill, but only inside these constraints.

## Review Focus

1. **Opened by double-click (`file://`)**: everything renders and there are no console errors. Covered by every e2e test using `file://`, plus `test_index_no_console_errors` (Task 3).
2. **Phone width (390 px)**: doors are not pinned, every summary is readable, and one tap enters the field page. Covered by `test_mobile_doors_stack_and_tap` (Task 6).
3. **`prefers-reduced-motion: reduce`**: no ink canvas, no zoom, and the theme still switches instantly. Covered by `test_reduced_motion_theme_instant` (Task 4).
4. **Rapid lamp-cord clicks during an ink animation**: the theme never desyncs from storage. Covered by `toggle ignored while animating` (unit) and `test_rapid_cord_clicks_consistent` (Task 4).
5. **GSAP CDN blocked/offline**: all content is visible and nothing is stuck at opacity 0. Covered by `test_no_gsap_content_visible` (Task 6) and `test_field_page_no_gsap` (Task 8).

---

## File Structure

```
index.html                 home: nav, hero, doors, story (timeline), contact, footer
finance.html | data.html | audit-ai.html | leadership.html   thin field pages (body[data-field])
assets/css/base.css        tokens (both themes), reset, nav, buttons, .ph, lamp cord, utilities
assets/css/home.css        hero, doors, timeline, contact
assets/css/field.css       field page layout and cards
assets/js/lib.js           PF.lib: pure helpers (no DOM)
assets/js/data.js          window.PORTFOLIO content (single source of truth)
assets/js/nav.js           PF.initNav(data, activeId): navbar + live clock
assets/js/ink.js           PF.playInk(opts): canvas ink transition
assets/js/theme.js         PF.createThemeController(opts), PF.initLampCord(controller)
assets/js/home.js          PF.initHero/initDoors/initTimeline/initContact
assets/js/field.js         PF.initFieldPage(data, fieldId)
assets/js/boot.js          per-page entry: decides .anim, wires everything
assets/img/                real images later; placeholders need no files
tests/unit/unit.html       loads harness + lib/data/theme + *.test.js
tests/unit/harness.js      test(), assert(), assertEqual(); sets window.__results
tests/unit/*.test.js       unit tests
tests/conftest.py          Playwright fixtures
tests/test_*.py            e2e tests
requirements-dev.txt       pytest, playwright
README.md                  how to edit content and deploy
.gitignore                 .superpowers/, __pycache__/, .pytest_cache/
```

Script order on every page: GSAP (2 tags, `defer`) → `lib.js` → `data.js` → `nav.js` → `ink.js` → `theme.js` → page script (`home.js` or `field.js`) → `boot.js`, all with `defer`. A tiny inline script in `<head>` (before CSS) reads `pf-theme` (inside try/catch) and sets `data-theme` to prevent a flash.

---

### Task 1: Tooling, test harness, pure helpers

**Files:**
- Create: `requirements-dev.txt`, `.gitignore`, `tests/conftest.py`, `tests/unit/harness.js`, `tests/unit/unit.html`, `tests/unit/lib.test.js`, `tests/test_unit.py`, `assets/js/lib.js`

**Interfaces:**
- Produces `PF.lib`:
  - `PH(label: string) -> {__placeholder: true, label: string}`
  - `isPlaceholder(v: any) -> boolean`
  - `listPlaceholders(obj: any, path = "") -> string[]` returns dot/bracket paths such as `"person.photo"` and `"fields[2].items[0].image"`.
  - `groupTimelineByYear(entries: {year: number|Placeholder}[]) -> {year, entries}[]` sorts years descending, puts the placeholder-year group last, omits empty years, and keeps the input order within a year.
  - `formatClock(date: Date, timeZone = "Asia/Jakarta") -> "HH:MM"` (24 h, via `Intl.DateTimeFormat`)
  - `nextIndex(i: number, n: number) -> number`
  - `fieldById(data, id: string) -> field | undefined`
- Produces the harness globals `test(name, fn)` (fn may be async), `assert(cond, msg)`, and `assertEqual(actual, expected, msg)` (deep, via JSON). After all tests run, it sets `window.__results = {passed, failed, failures: [{name, message}]}`.
- Produces pytest fixtures in `tests/conftest.py`: `site(name) -> str` (the `file://` URI of a root file via `Path.as_uri()`), `page` (Chromium 1440×900), `mobile_page` (390×844, `has_touch=True`, `is_mobile=True`), `reduced_page` (1440×900, `reduced_motion="reduce"`), and `offline_page` (1440×900, with every request to `cdn.jsdelivr.net` aborted). Every page fixture collects console errors into `page.console_errors: list[str]`.

- [ ] **Step 1: Install tooling and init git**

```powershell
python -m pip install --user pytest
& $git init; & $git add -A; & $git commit -m "chore: references and design spec"
```
Expected: `pytest --version` works via `python -m pytest --version`, and the first commit is created. Write `requirements-dev.txt` (`pytest`, `playwright`) and `.gitignore` as listed above.

- [ ] **Step 2: Write the harness, `unit.html`, `test_unit.py`, and failing `lib.test.js`**

`test_unit.py::test_unit_suite` opens `tests/unit/unit.html`, waits for `window.__results`, and asserts `failed == 0` and `passed > 0`, printing the failures. `lib.test.js` must contain:

```js
test("PH and isPlaceholder", () => {
  assert(PF.lib.isPlaceholder(PF.lib.PH("Photo")));
  assert(!PF.lib.isPlaceholder("Photo")); assert(!PF.lib.isPlaceholder(null));
});
test("listPlaceholders finds nested paths", () => {
  const P = PF.lib.PH;
  assertEqual(PF.lib.listPlaceholders({a: P("x"), b: [{c: 1}, {c: P("y")}]}), ["a", "b[1].c"]);
});
test("groupTimelineByYear: desc, placeholder last, order kept", () => {
  const P = PF.lib.PH, ph = P("UNDIP year");
  const g = PF.lib.groupTimelineByYear([{year: 2025, t: "a"}, {year: ph, t: "u"}, {year: 2026, t: "b"}, {year: 2025, t: "c"}]);
  assertEqual(g.map(x => PF.lib.isPlaceholder(x.year) ? "ph" : x.year), [2026, 2025, "ph"]);
  assertEqual(g[1].entries.map(e => e.t), ["a", "c"]);
});
test("formatClock uses WIB", () => {
  assertEqual(PF.lib.formatClock(new Date("2026-12-03T07:02:00Z")), "14:02");
});
test("nextIndex wraps", () => { assertEqual(PF.lib.nextIndex(3, 4), 0); assertEqual(PF.lib.nextIndex(1, 4), 2); });
```

- [ ] **Step 3: Run and verify it fails**

Run `python -m pytest tests/test_unit.py -v`. Expected: FAIL (`PF` is undefined).

- [ ] **Step 4: Implement `assets/js/lib.js`** (IIFE, `window.PF = window.PF || {}; PF.lib = {...}`)

- [ ] **Step 5: Run and verify it passes**

Run `python -m pytest tests/test_unit.py -v`. Expected: PASS.

- [ ] **Step 6: Commit** with `& $git add -A; & $git commit -m "feat: test tooling and pure helpers"`

---

### Task 2: Content data

**Files:**
- Create: `assets/js/data.js`, `tests/unit/data.test.js` (add it to `unit.html`), `tests/test_data_files.py`

**Interfaces:**
- Consumes: `PF.lib.PH`.
- Produces `window.PORTFOLIO`:

```js
{
  person: { name: "Ahmad Hafidz Zein", shortName: "Hafidz",
    headline: "Accounting Student @ UNDIP · Aspiring Financial & Business Analyst",
    location: "Semarang, Indonesia", timeZone: "Asia/Jakarta",
    roles: ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"],
    photo: Image, cv: PH("CV PDF"),
    links: { linkedin: "https://www.linkedin.com/in/hafidzzeinn",
             github: "https://github.com/hafidzzein", email: PH("Email address") } },
  fields: [ { id, label, page, doorColor, plaque, summary: string, highlights: string[4..5],
              items: Item[] } ×4 ],
  timeline: [ { year: number|PH, month: string|null, title, org, fieldId: string|null } ]
}
// Item  = { kind: "project"|"cert"|"role", title, org, date, desc, tags: string[], link: string|PH|null, image: Image|null }
// Image = { src: string|PH, alt: string }
```

Content comes from spec §5.4, copied verbatim where it gives values (dates, names, `r = −0.54`, `r = 0.41`, 286 students / 50 variables, repo URL). The labels and plaques are `Finance/FINANCE`, `Data/DATA`, `Audit & AI/AUDIT & AI`, and `Leadership/LEADERSHIP`. Use placeholders for: `person.photo.src`, `person.cv`, `links.email`, ClearAudit `desc` details, ClearAudit `link`, ClearAudit `image.src`, the Wharton and UIUC credential titles, every certificate `image.src`, and the UNDIP entry `year`. The timeline holds one entry per experience and certificate group in §5.4, plus `{year: PH("UNDIP entry year"), title: "Started Accounting at Universitas Diponegoro"}`. A timeline entry's `year` is the **start** year of the activity; for example, the Sep 2025–Mar 2026 workshop goes in 2025. The summary and highlights copy is short English written by the builder from §5.4.

- [ ] **Step 1: Write failing tests.** `data.test.js` covers:
  - The field ids in order equal `["finance","data","audit-ai","leadership"]`, and each `page` equals `id + ".html"`.
  - The door colors equal the Global Constraints values.
  - `roles` deep-equals the list above.
  - Each field has 4–5 highlights and ≥ 1 item.
  - `JSON.stringify(PORTFOLIO)` does not match `/(\+62|\b08)\d{7,}/`.
  - The data field contains a `project` item whose desc includes `"−0.54"` and whose link is `"https://github.com/hafidzzein/sql-datacamp-project"`.
  - The audit-ai field contains a `project` item titled `"ClearAudit"`.
  - `listPlaceholders(PORTFOLIO)` includes `"person.photo.src"`, `"person.links.email"`, and `"person.cv"`.
  - Some timeline entry has a placeholder year.

  `test_data_files.py::test_field_pages_exist` asserts the four HTML files exist. It stays red until Task 8, so mark it `@pytest.mark.xfail(strict=True, reason="pages land in Task 8")` and remove the mark in Task 8.

- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_unit.py -v`. Expected: FAIL (`PORTFOLIO` is undefined).
- [ ] **Step 3: Write `assets/js/data.js`.** At the top, add a comment in Indonesian explaining how to replace a placeholder.
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: unit PASS, the pages test XFAIL.
- [ ] **Step 5: Commit** with `"feat: portfolio content data"`

---

### Task 3: Shared shell (tokens, nav, clock, page skeleton)

**Files:**
- Create: `assets/css/base.css`, `assets/js/nav.js`, `assets/js/boot.js`, `index.html` (the skeleton: `<header id="nav">`, empty `<section>`s `#hero #doors #story #contact`, `<footer>`), `tests/test_shell.py`

**Interfaces:**
- Produces:
  - `PF.initNav(data, activeId: string|null)`: renders into `#nav` the logo `Hafidz Zein` (links to `index.html`), the links Home (`index.html`), Finance, Data, Audit & AI, Leadership (their pages), My story (`index.html#story`), and Contact (`index.html#contact`), plus `.nav-clock` with the text `Semarang · HH:MM`, updated every 30 s through `formatClock`. The active link gets `aria-current="page"`. The nav is sticky. Below 768 px the links collapse behind a `button.nav-toggle` with `aria-expanded`.
  - `PF.animEnabled() -> boolean` (in `boot.js`): returns true when `!!window.gsap` and reduced motion is not requested. `boot.js` adds `anim` to `<html>` when it returns true, then calls each page's init functions if they exist.
- `base.css` defines CSS variables for both themes under `[data-theme="dark"]` and `[data-theme="light"]`, the `.ph` style (dashed 1.5px gold border with the label shown through `::after{content:attr(data-ph-label)}`), and the `.btn-gold` and `.btn-ghost` buttons. Fonts are Sora (headings, 700/800) and Inter (body), loaded from Google Fonts with a `system-ui` fallback.

- [ ] **Step 1: Write failing tests**
  - `test_nav_links_and_clock(page)` opens `index.html` and asserts:
    - There are 8 nav links.
    - The `Finance` link has href `finance.html`.
    - `.nav-clock` matches `^Semarang · \d{2}:\d{2}$`.
    - `html[data-theme]` is `dark`.
  - `test_index_no_console_errors(page)` asserts `page.console_errors == []` after load.
  - `test_mobile_nav_toggle(mobile_page)` asserts the links are hidden, then visible after a tap on `.nav-toggle`.
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_shell.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement** `base.css`, `nav.js`, `boot.js`, the `index.html` skeleton, and the head theme bootstrap.
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: PASS (pages test XFAIL).
- [ ] **Step 5: Commit** with `"feat: shared shell, tokens, nav and clock"`

---

### Task 4: Theme controller, lamp cord, ink transition

**Files:**
- Create: `assets/js/theme.js`, `assets/js/ink.js`, `tests/unit/theme.test.js` (add to `unit.html`), `tests/test_theme.py`
- Modify: `assets/css/base.css` (lamp cord), `assets/js/boot.js` (wire up)

**Interfaces:**
- Produces:
  - `PF.createThemeController({storage, animate, root}) -> {get(), toggle(origin), isAnimating()}`
    - `storage` is localStorage-like and may throw on any call.
    - `animate(origin:{x,y}, toTheme, apply: () => void) -> Promise<void>` must call `apply()` exactly once, at full coverage.
    - `root` defaults to `document.documentElement`.
    - `get()` reads from `root.dataset.theme` and falls back to `"dark"`.
    - `toggle()` returns `Promise<"dark"|"light">`. A call made while an animation is running returns the in-flight promise and changes nothing.
    - After `apply()`, the controller sets `data-theme` and writes `pf-theme`, swallowing storage errors.
  - `PF.playInk({x, y, color, duration = 1100}, apply) -> Promise<void>`
    - Draws a fixed full-viewport `<canvas class="ink">` (`pointer-events:none`, z-index above everything).
    - The blob grows from (x, y) in the target theme's background color. Its radius is modulated by 5–7 summed sines with random phases (the edge noise) plus 6–9 thin tendrils that run ahead of the edge.
    - When the blob covers the farthest viewport corner, it calls `apply()`, fades the canvas out over 250 ms, removes it, and resolves.
  - `PF.instantAnimate(origin, toTheme, apply)` calls `apply()` and resolves. It is used when `animEnabled()` is false.
  - `PF.initLampCord(controller)` renders `button.lamp-cord[aria-label="Toggle light/dark theme"]` at the top right (fixed, under the nav). It is a gold cord (2 px × 120 px) with a pull knob. Clicking it, or pressing Enter/Space, plays a short pull-down tween when anim is enabled and calls `toggle()` with the knob's center as origin.

- [ ] **Step 1: Write failing tests.** `theme.test.js`, using a fake root `{dataset:{}}` and fake storage:

```js
test("defaults to dark", () => { assertEqual(mk().c.get(), "dark"); });
test("toggle applies and persists", async () => { const m = mk(); assertEqual(await m.c.toggle({x:0,y:0}), "light");
  assertEqual(m.root.dataset.theme, "light"); assertEqual(m.store["pf-theme"], "light"); });
test("toggle ignored while animating", async () => { const m = mk({manual: true});
  const p1 = m.c.toggle({x:0,y:0}); const p2 = m.c.toggle({x:0,y:0}); assert(p1 === p2); m.finish(); await p1;
  assertEqual(m.c.get(), "light"); assertEqual(m.store["pf-theme"], "light"); });
test("storage that throws still toggles", async () => { const m = mk({throwing: true});
  assertEqual(await m.c.toggle({x:0,y:0}), "light"); });
```

  (`mk()` is a helper in the test file that builds a fake root, a fake storage, and an `animate` that calls `apply` immediately. With `manual`, it defers `apply` until `m.finish()` is called.)

  `test_theme.py`:
  - `test_cord_toggles_and_persists(page)`: click the cord, wait up to 3 s for `data-theme == "light"`, reload, and assert it is still `light`.
  - `test_ink_canvas_appears_then_removed(page)`: right after a click, `canvas.ink` exists. Within 3 s it is gone.
  - `test_reduced_motion_theme_instant(reduced_page)`: there is no `anim` class, the click gives `light` within 200 ms, and `canvas.ink` never appears.
  - `test_rapid_cord_clicks_consistent(page)`: three clicks within 150 ms, then wait 3 s. `data-theme` must equal `localStorage['pf-theme']`, and no `canvas.ink` may remain.
  - `test_cord_keyboard(page)`: focus the cord and press Enter. The theme changes.
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_unit.py tests/test_theme.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement** `theme.js`, `ink.js`, the lamp-cord CSS, and the boot wiring. `boot.js` builds the controller with `localStorage` and, when `animEnabled()` is true, with `animate = (o, t, apply) => PF.playInk({x: o.x, y: o.y, color: t === "light" ? "#f3ede2" : "#0e0e10"}, apply)`. Otherwise it uses `PF.instantAnimate`.
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: PASS.
- [ ] **Step 5: Commit** with `"feat: lamp-cord theme switch with ink transition"`

---

### Task 5: Hero, contact, footer

**Files:**
- Create: `assets/css/home.css`, `assets/js/home.js` (`initHero`, `initContact`), `tests/test_home_hero.py`
- Modify: `index.html` (link `home.css` and `home.js`)

**Interfaces:**
- Consumes: `PORTFOLIO.person`, `PF.lib.nextIndex`, `PF.lib.isPlaceholder`, `PF.animEnabled`.
- Produces:
  - `PF.initHero(data)` renders into `#hero`:
    - The tag `● Accounting student @ UNDIP` and an `h1` `Hi, I'm Hafidz.`
    - `I am a` and `.role-card` (the spiral-calendar card from mockup A). Every 2600 ms it shows the next role, with a page-flip tween when anim is on and an instant swap when it is off.
    - `a.btn-gold` `Let's talk →` (to `#contact`) and `a.btn-ghost` `See my work` (to `#doors`).
    - `.hero-photo`, which is a `.ph` box labeled `Your photo (no background)` while the photo is a placeholder.
    - An entrance stagger when anim is on.
  - `PF.initContact(data)` renders into `#contact`:
    - The heading `Got a project? Let's talk.` and a one-line invite.
    - Links `a[data-contact="linkedin"]`, `a[data-contact="github"]`, and `a[data-contact="email"]`. While the email is a placeholder, the email link renders as a `.ph` span instead of an `<a>`.
    - A CV button that renders only when `person.cv` is not a placeholder.
  - The footer shows `© 2026 Ahmad Hafidz Zein`.

- [ ] **Step 1: Write failing tests**
  - `test_hero_texts(page)`: the `h1` text is `Hi, I'm Hafidz.`, and the `.role-card` text is in `roles`.
  - `test_role_card_cycles(page)`: within 6 s the `.role-card` text changes at least once.
  - `test_hero_photo_placeholder(page)`: `#hero .ph[data-ph-label]` exists.
  - `test_contact_links(page)`: the linkedin href equals the data value, the github href equals the data value, and the email is a `.ph`. There is no element containing `+62`.
  - `test_no_cv_button_while_placeholder(page)`
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_home_hero.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: PASS.
- [ ] **Step 5: Commit** with `"feat: hero with rotating role card, contact and footer"`

---

### Task 6: Doors section

**Files:**
- Modify: `assets/js/home.js` (`initDoors`), `assets/css/home.css`
- Create: `tests/test_doors.py`

**Interfaces:**
- Consumes: `PORTFOLIO.fields`, `PF.animEnabled`, GSAP `matchMedia` and ScrollTrigger.
- Produces: `PF.initDoors(data)` renders into `#doors`:
  - The heading `Magic happens behind the doors`.
  - For each field, an `a.door[data-field][href=page]` with an accessible name of `"<label>: open"`. The door is drawn in CSS (an arched top, vertical panel stripes, the door color, a gold plaque with `plaque` text, and a gold handle `.door-handle`).
  - For each field, a `.door-summary[data-field]` with the label, the `summary`, and the `highlights` as a `<ul>`.
  - `#doors[data-active]` holds the current field id.
  - **Desktop (≥ 768 px, anim on):** the section is pinned for `+=400%`. Each 100% shows one large door centered with its summary panel on the right and sets `data-active`. After the fourth door, all four line up in a row (the `.lineup` class on `#doors`) before the pin releases.
  - **Mobile (< 768 px) or anim off:** there is no pin. Each field renders as a stacked card (a small door plus its full summary), and everything is visible.
  - **Click/tap** on any door: when anim is on, scale the door wrapper about `.door-handle` (`transform-origin` at the handle) to about 6× over 700 ms with the background fading to the door color, then set `location.href = page`. When anim is off, navigate immediately. One click always navigates.

- [ ] **Step 1: Write failing tests**
  - `test_four_doors_in_order(page)`: `a.door` `data-field` values in order match the field ids, and the hrefs match the pages.
  - `test_desktop_scroll_sequence(page)`: scroll to `#doors`, then wheel in steps of 0.5 viewport height while recording `data-active`. The recorded sequence must contain all four ids in order, and `#doors` must eventually have the `lineup` class.
  - `test_door_click_navigates(page)`: click the data door, and the URL ends with `data.html` within 3 s.
  - `test_mobile_doors_stack_and_tap(mobile_page)`: no ancestor `.pin-spacer`, all four `.door-summary` are visible, and a tap on the finance door gives a URL ending `finance.html`.
  - `test_no_gsap_content_visible(offline_page)`:
    - `html` lacks `anim`.
    - The hero `h1`, all 4 doors, all 4 summaries, and every `.year-group` are visible.
    - No `.door` has a computed opacity < 1.

  The `.year-group` part stays red until Task 7. Keep that assertion in the test and mark the test `xfail(strict=True)` until Task 7 removes the mark.
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_doors.py -v`. Expected: FAIL (`test_no_gsap_content_visible` XFAIL).
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: PASS, with the marked tests XFAIL.
- [ ] **Step 5: Visual check:** open `index.html` in the browser pane at 1440 px and compare the doors against video 1 at about 4–9 s.
- [ ] **Step 6: Commit** with `"feat: scroll-driven doors with zoom-in navigation"`

---

### Task 7: Timeline ("Let's go back in time")

**Files:**
- Modify: `assets/js/home.js` (`initTimeline`), `assets/css/home.css`, `tests/test_doors.py` (remove the xfail mark)
- Create: `tests/test_timeline.py`

**Interfaces:**
- Consumes: `PORTFOLIO.timeline` and `PF.lib.groupTimelineByYear`.
- Produces: `PF.initTimeline(data)` renders into `#story`:
  - `My story` and the heading `Let's go back in time.`
  - On the left, a sticky giant year `.story-year` (Sora 800, about 9rem).
  - On the right, a vertical line with a `.year-group[data-year]` per group (placeholder groups get `data-year="ph"` and a `.ph` label). Each group has `.story-item`s showing month, title, and org.
  - When anim is on, a ScrollTrigger per group updates `.story-year` text as the group crosses the center, with a short vertical roll tween, and the line progress fills gold as you scroll.
  - When anim is off, `.story-year` is hidden and each group shows its own year heading.

- [ ] **Step 1: Write failing tests**
  - `test_year_groups_order(page)`: the `data-year` values equal `["2026", "2025", "ph"]`. This uses the actual data; adjust it only if §5.4 dates change.
  - `test_story_year_updates_on_scroll(page)`: scroll into the 2025 group, and `.story-year` reads `2025` within 2 s.
  - `test_timeline_no_anim_shows_headings(reduced_page)`: each group shows a visible year heading.
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_timeline.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement, and remove the xfail from `test_no_gsap_content_visible`.**
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: PASS (only the pages test XFAIL).
- [ ] **Step 5: Commit** with `"feat: scroll timeline"`

---

### Task 8: Field pages

**Files:**
- Create: `finance.html`, `data.html`, `audit-ai.html`, `leadership.html`, `assets/css/field.css`, `assets/js/field.js`, `tests/test_field_pages.py`
- Modify: `tests/test_data_files.py` (remove the xfail)

**Interfaces:**
- Consumes: `PF.lib.fieldById`, `PF.initNav(data, fieldId)`, the theme and lamp cord, `PF.animEnabled`.
- Produces: each page is a thin HTML file with `<body data-field="<id>">` that is otherwise identical apart from `<title>`. `boot.js` calls `PF.initFieldPage(PORTFOLIO, body.dataset.field)`, which renders:
  - The header: the label as `h1`, the `summary`, and the highlight chips. The header band is tinted with `doorColor`.
  - **Project items** become `.project-card[data-kind="project"]`, a large card with a CSS monitor mockup holding `image` (or a `.ph`), the title, org and date, the desc, tag chips, and a link button (or `.ph`). The layout follows the "Sundown Studio" cards in video 1 at about 15–18 s.
  - **Cert and role items** become `.item-card[data-kind]` in a responsive grid, showing the title, org, date, and a 1–2 line desc, plus a small image `.ph` for certs.
  - `a.back-to-doors[href="index.html#doors"]` with the text `← Back to the doors`, placed both top and bottom.
  - A fade-up entrance when anim is on.

- [ ] **Step 1: Write failing tests**
  - `test_each_field_page_renders(page)`, parametrized over the 4 ids:
    - The `h1` equals the label.
    - The count of `.project-card` plus `.item-card` equals the data item count.
    - `aria-current` is set on the nav link.
    - The back link href is `index.html#doors`.
    - There are no console errors.
  - `test_data_page_sql_project(page)`: the project card contains `−0.54` and a link to the repo.
  - `test_theme_carries_to_field_page(page)`: switch to light on the index, then open `finance.html`, and `data-theme` is `light`.
  - `test_field_page_no_gsap(offline_page)`: all cards are visible with opacity 1.
- [ ] **Step 2: Run and verify it fails.** Run `python -m pytest tests/test_field_pages.py -v`. Expected: FAIL.
- [ ] **Step 3: Implement, and remove the xfail in `test_data_files.py`.**
- [ ] **Step 4: Run and verify it passes.** Run `python -m pytest -v`. Expected: all PASS, no XFAIL left.
- [ ] **Step 5: Commit** with `"feat: field pages"`

---

### Task 9: README, responsive polish, final verification

**Files:**
- Create: `README.md`
- Modify: CSS files as needed from the visual pass

**Interfaces:**
- Consumes: everything above.
- Produces: `README.md`, in Indonesian, with:
  - How to view the site (double-click `index.html`).
  - How to replace placeholders: edit `assets/js/data.js`, put images in `assets/img/`, and the list of placeholder paths, which are exactly the output of `PF.lib.listPlaceholders(PORTFOLIO)`.
  - How to run the tests (`python -m pytest -v`).
  - How to deploy to GitHub Pages: create the repo, push, then Settings → Pages → Deploy from branch `main` / root. This gives the URL `https://hafidzzein.github.io/<repo>/`.

- [ ] **Step 1: Add `test_readme_lists_all_placeholders`** in `tests/test_data_files.py`: evaluate `listPlaceholders(PORTFOLIO)` on `index.html` via Playwright and assert that every path appears in `README.md`. Run it and expect FAIL.
- [ ] **Step 2: Write `README.md`.** Run `python -m pytest -v` and expect all PASS.
- [ ] **Step 3: Visual pass in the browser pane** at 1440×900, 1024×768, and 390×844, in both themes. Check that:
  - Nothing overflows horizontally.
  - Text contrast is readable in light mode.
  - The hero matches mockup A.
  - The door sequence feels like video 1.
  - The ink transition is smooth.

  Fix issues in CSS only.
- [ ] **Step 4: Run the full suite.** Run `python -m pytest -v`. Expected: all PASS.
- [ ] **Step 5: Commit** with `"docs: README with editing and deploy guide; responsive polish"`
