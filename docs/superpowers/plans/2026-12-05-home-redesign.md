# Home Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (chosen: native, inline; the user asked for few subagents) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the home page as a roomier, reference-inspired page (capsule header, hero with a monochrome photo toggle and socials, stats, about, expanding room columns, closing marquee) while the four rooms stay the core.

**Architecture:** Same vanilla stack: `data.js` holds content, pure helpers in `lib.js`, renderers in `home.js`/`nav.js`, styles in `base.css`/`home.css`, `boot.js` wires modules. GSAP/ScrollTrigger only enhance; every section renders complete without them. The pinned door sequence is removed and replaced by CSS-driven flex columns.

**Tech Stack:** HTML, CSS, vanilla JS (classic scripts, works on `file://`), GSAP + ScrollTrigger + Lenis from CDN, Google Fonts (Inter, Sora, + Instrument Serif), pytest + Playwright, in-browser unit suite `tests/unit/unit.html`.

**Spec:** `docs/superpowers/specs/2026-12-05-home-redesign-design.md`

## Global Constraints

- All visible copy in English. Copy pinned below is used verbatim.
- Keep the gold/dark + light themes; room colours come from `field.doorColor`. Lamp cord stays the only theme control.
- Email stays hidden (`email: null`); the main call to action is LinkedIn `https://www.linkedin.com/in/hafidzzeinn`; GitHub `https://github.com/hafidzzein`.
- `#doors`, `#story`, `#contact` ids stay (room pages link `index.html#doors`).
- No number or claim that is not computed from `window.PORTFOLIO`.
- Without GSAP, with reduced motion, and on 390px phones all content is visible and usable.
- Every new data value rendered into HTML goes through `PF.lib.esc`.
- After any asset change run `python tools/bump_version.py`.
- Work on branch `home-redesign`; never push. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Light theme: serif headings, column gradients, stars and the pass card stay readable (≥ 4.5:1 for small text) → Task 4/5/6 contrast checks.
2. No GSAP / CDN blocked: all four columns open and visible, stats show final numbers, marquee shows text, photo toggle still works → Task 5/6 offline tests.
3. Keyboard only: Tab opens each column in turn; the photo toggles with Enter and Space and reports `aria-pressed` → Task 3/5 tests.
4. Back button after clicking a column (bfcache): no veil left, column not stuck enlarged → Task 5 test.
5. 390px phone and 1280×600 laptop: no horizontal overflow (the marquee!), the open column's text fits the viewport → Task 5/6 tests.

---

### Task 1: Data and pure helpers

**Files:**
- Modify: `assets/js/data.js` (person block), `assets/js/lib.js`
- Test: `tests/unit/lib.test.js`, `tests/unit/data.test.js`

**Interfaces:**
- Produces:
  - `person.handle = "@hafidzzeinn"`
  - `person.about = { title: "Turning numbers into", titleEm: "clear decisions", text: "<spec About text verbatim>" }`
  - `PF.lib.itemTime(item) -> number` — sortable month index (`year*12 + month0`); for a role use `item.end` (`"YYYY-MM"`); otherwise the **last** `Mon YYYY` found in `item.date` (`"Mar 2026 – May 2026"` → May 2026); `-1` when nothing parses.
  - `PF.lib.homeStats(data) -> [{ value: number, label: string }]` — exactly, in order: `{certs, "Certificates"}`, `{Bloomberg-org certs (org === "Bloomberg"), "Bloomberg certifications"}`, `{roles, "Roles & committees"}`, `{fields.length, "Fields of work"}`.
  - `PF.lib.roomPreview(field, n) -> { kind: "images", items } | { kind: "roles", items }` — certs with `image`, newest first by `itemTime` (ties keep data order), max `n`; if none, roles newest first, max `n`.
  - `PF.lib.fieldCounts(field) -> { certs: number, roles: number }`

- [ ] **Step 0:** `git switch -c home-redesign`; commit the spec and this plan (`docs: home redesign spec and plan`).
- [ ] **Step 1: Write failing unit tests** in `tests/unit/lib.test.js`:
  - `itemTime`: `{date:"Sep 2026"}` → `2026*12+8`; `{date:"Mar 2026 – May 2026"}` → `2026*12+4`; `{kind:"role", end:"2025-11", date:"x"}` → `2025*12+10`; `{date:"soon"}` → `-1`.
  - `homeStats(window.PORTFOLIO)` (unit page loads no LinkedIn file) → values `[32, 4, 9, 4]` and the four labels above.
  - `roomPreview`: a field with certs dated `"Jan 2025"`(img), `"Mar 2026"`(img), `"Feb 2026"`(no img), `"Dec 2025"`(img), `"Jul 2024"`(img) and n=3 → titles in order Mar 2026, Dec 2025, Jan 2025; a field with only roles → `kind === "roles"`, newest `end` first; finance from real data → `kind "images"`, length 3; leadership → `kind "roles"`.
  - `fieldCounts` on real finance → `{certs: 6, roles: 4}`.
- [ ] **Step 2: Run** `pytest tests/test_unit.py -q` → FAIL (functions undefined).
- [ ] **Step 3: Implement** the four helpers in `lib.js` and export them on `PF.lib`; add `handle` and `about` to `data.js`. Month names: `Jan … Dec` (3 letters).
- [ ] **Step 4: Run** `pytest tests/test_unit.py -q` → PASS.
- [ ] **Step 5: Commit** `feat: data and helpers for the home redesign`.

### Task 2: Page shell, fonts and section frame

**Files:**
- Modify: `index.html`, `finance.html`, `data.html`, `audit-ai.html`, `leadership.html` (font link), `assets/css/base.css`, `assets/js/boot.js`
- Test: `tests/test_shell.py`

**Interfaces:**
- Produces: sections in order `#hero, #stats, #about, #doors, #story, #contact`; boot calls `initHero, initStats, initAbout, initDoors, initTimeline, initContact` (each skipped if missing, as today). CSS helpers every later task uses:
  - `.sec-label` — mono small caps label, rendered as `<p class="sec-label"><span>03</span> / About</p>`.
  - `.serif` — `font-family: "Instrument Serif", serif; font-style: italic; font-weight: 400`.
  - `.home-section` — vertical padding `clamp(72px, 12vw, 160px)`.
  - `.display` — big thin Inter heading (weight 400, letter-spacing −0.02em).
- Font URL adds `family=Instrument+Serif:ital@0;1` to the existing Google Fonts link on all 5 pages.

- [ ] **Step 1: Failing test** `test_home_sections_in_order`: ids of `main > section` equal `["hero","stats","about","doors","story","contact"]`; `getComputedStyle` of a `.serif` probe element has `fontStyle === "italic"`.
- [ ] **Step 2: Run** `pytest tests/test_shell.py -q` → FAIL.
- [ ] **Step 3: Implement** the sections, font link, CSS helpers and boot calls.
- [ ] **Step 4: Run** `pytest tests/test_shell.py -q` → PASS.
- [ ] **Step 5: Commit** `feat: home section frame and serif display type`.

### Task 3: Capsule header (all pages)

**Files:**
- Modify: `assets/js/nav.js`, `assets/css/base.css`
- Test: `tests/test_shell.py`, `tests/unit/render.test.js`

**Interfaces:**
- Consumes: `data.person.links.linkedin`.
- Produces: `.nav-inner` is a floating centred capsule (blurred background, rounded 999px, max-width ~1100px). After the links: `.nav-clock`, then `<a class="nav-cta" href="<linkedin>" target="_blank" rel="noopener">Say hi ↗</a>`. On the home page a scroll spy sets `aria-current="page"` on Home while `#hero`…`#doors` is under the header, on My story for `#story`, on Contact for `#contact` (IntersectionObserver; works without GSAP). On room pages behaviour is unchanged.

- [ ] **Step 1: Failing tests:**
  - `test_nav_links_and_clock`: `#nav a` count becomes `9`; `.nav-cta` href is the LinkedIn URL; rest unchanged.
  - `test_nav_spy_follows_section`: scroll `#story` into view → `.nav-links a[aria-current=page]` text is `My story`; scroll `#contact` into view → `Contact`; back to top → `Home`.
  - `test_nav_does_not_cover_lamp_cord`: bounding boxes of `#nav .nav-inner` and `.lamp-cord` do not intersect at 1440×900.
  - mobile toggle test stays as is.
- [ ] **Step 2: Run** `pytest tests/test_shell.py -q` → FAIL.
- [ ] **Step 3: Implement** in `nav.js` / `base.css`.
- [ ] **Step 4: Run** `pytest tests/test_shell.py tests/test_field_pages.py tests/test_unit.py -q` → PASS.
- [ ] **Step 5: Commit** `feat: capsule header with section highlight and Say hi link`.

### Task 4: Hero with photo toggle and socials

**Files:**
- Modify: `assets/js/home.js` (`PF.initHero`), `assets/css/home.css`
- Test: `tests/test_home_hero.py`, `tests/test_motion.py`, `tests/test_review_fixes.py`

**Interfaces:**
- Consumes: `person.name, handle, roles, headline, location, photo, links`.
- Produces markup (classes later tests use):
  - `.hero-copy` with `p.sec-label` (`01 / Portfolio '26`), `h1` = `person.name`, `.hero-role` line `Aspiring <span class="role-card serif" aria-hidden="true">…</span> · Semarang, Indonesia` + the existing `.role-wrap .visually-hidden` list, `p.hero-lead` = headline, `.hero-ctas` (`a.btn-gold` → `#contact` "Let's talk", `a.btn-ghost` → `#doors` "See my work"), `.hero-socials` with `a[data-social=linkedin]` "LinkedIn ↗" and `a[data-social=github]` "GitHub ↗" (`target=_blank rel=noopener`).
  - `.hero-visual` → `<button class="photo-card" type="button" aria-pressed="false" aria-label="Show photo in monochrome">` containing `img.hero-photo`, `.tag-tl` (handle), `.tag-tr` (`01 · Portrait`), `.tag-bottom` hint.
  - Behaviour: hover/focus-visible → CSS grayscale preview; click (or Enter/Space, native button) toggles `.is-mono` + `aria-pressed`; hint text `Click for monochrome` / `Monochrome · click for color`; aria-label flips to `Show photo in color`. Not persisted.
  - Keep `.hero-mark` (big faint "Zein") and the existing scroll parallax on `.hero-copy`, `.hero-photo`, `.hero-mark`.

- [ ] **Step 1: Failing tests** (update existing ones):
  - `test_hero_texts`: `h1` == `"Ahmad Hafidz Zein"`; `.role-card` text in ROLES; `.hero-role` starts with `"Aspiring"`; button hrefs unchanged.
  - `test_display_name_is_zein` (test_motion): drop the h1 line, keep nav logo `Zein` on both pages.
  - `test_hero_socials`: hrefs of `[data-social=linkedin]`, `[data-social=github]` equal the two URLs, both `target=_blank`.
  - `test_photo_toggles_monochrome`: initial `aria-pressed=false`, img computed `filter` is `none` with mouse elsewhere; click → `aria-pressed=true`, card has `is-mono`, filter contains `grayscale(1)`, hint text `Monochrome · click for color`; press `Enter` while focused → back to `false`; `Space` → `true`.
  - `test_photo_toggle_without_gsap` (offline_page): click toggles too.
  - contrast test in `test_review_fixes.py`: selector list becomes `[".hero .sec-label", ".hero-socials a", "#hero .btn-gold", ".story-when"]` (door selectors move to Task 5).
- [ ] **Step 2: Run** `pytest tests/test_home_hero.py tests/test_motion.py -q -k "hero or display"` → FAIL.
- [ ] **Step 3: Implement** markup, CSS (photo card rounded ~22px, tags in mono 10–11px), toggle handler.
- [ ] **Step 4: Run** `pytest tests/test_home_hero.py tests/test_motion.py tests/test_review_fixes.py -q -k "hero or display or contrast or role"` → PASS.
- [ ] **Step 5: Commit** `feat: hero with tagged photo, monochrome toggle and social links`.

### Task 5: Stats, About and the room columns

**Files:**
- Modify: `assets/js/home.js` (add `PF.initStats`, `PF.initAbout`; replace `PF.initDoors`, `doorHTML`, `summaryHTML`, `zoomInto`, pageshow handler), `assets/css/home.css` (delete all `.door*` / `.doors-*` / lineup rules; add stats, about, columns)
- Test: rewrite `tests/test_doors.py`; delete door tests in `tests/test_motion.py` (`test_doors_have_depth`, `test_door_swings_open_between_rooms`, `test_doors_closed_again_in_lineup`, `test_door_click_opens_then_navigates`, `test_refresh_mid_page_keeps_pin_position`, `scroll_pin_to`, `LEAF`, `ROT`), `tests/test_review_fixes.py` (`test_bfcache_restore_clears_door_zoom`, `test_summary_fits_short_laptop_viewport`, `test_keyboard_reaches_all_doors` → rewritten below), `tests/test_minor_fixes.py` (door selectors → `#doors a.room-col`; delete `test_reduced_motion_door_hover_static`), `tests/test_asset_version.py` (`.door` → `a.room-col`); new `tests/test_home_sections.py`.

**Interfaces:**
- Consumes: `PF.lib.homeStats`, `roomPreview(field, 3)`, `fieldCounts`, `person.about`, `.sec-label`, `.serif`, `.home-section`.
- Produces:
  - `#stats`: four `.stat` cards, each `<p class="stat-num" data-value="N">N</p><p class="stat-label">…</p>`. With animation, numbers count up from 0 once when in view (ScrollTrigger `once`); final text always equals `data-value`.
  - `#about`: `p.sec-label` (`03 / About`), `h2.display` = `title` + ` <span class="serif">titleEm</span>`, `p.about-text`, `a.btn-ghost[data-about-linkedin]` "Connect on LinkedIn ↗".
  - `#doors`: `p.sec-label` (`04 / What I do`), `h2.display` "Pick a <span class=serif>room</span>", `.room-cols` containing per field `a.room-col[data-field][href=field.page][style="--room:<doorColor>"]` with `aria-label="<label>: enter room"`; inside: `.col-num` (`01`…), `.col-name` (vertical, `aria-hidden`), `.col-body` (`h3` label, `p` summary, `p.col-counts` e.g. `6 certificates · 4 roles` — omit a zero part, `span.col-enter` "Enter room →"), `.col-preview` (images: up to 3 `img` with `loading="lazy"` and the cert `alt`, fanned with rotation; roles: `ul` of up to 3 `title · date`).
  - Open state: `.room-cols[data-active=<id>]` + `.room-col.is-open`. First field open initially. `mouseenter`/`focus` on a column sets it; desktop CSS `flex: 3.4` for open, `1` otherwise, transition ~0.55s.
  - Layout switch: `@media (min-width: 900px) and (hover: hover)` = columns (height `min(72vh, 640px)`); otherwise stacked cards, all bodies visible, previews shown.
  - Click: modified clicks pass through; with animation → `.room-col.zooming` scales up and a `.room-veil` (fixed, background `var(--room)`) fades in over ~0.5s, then `PF.navigate(href)`; reduced motion / no GSAP → `body.leaving` fade 200ms, then navigate (as today). `pageshow` with `persisted` removes the veil, `.zooming`, `body.leaving` and clears transforms.
  - Entrance: columns fade/rise in once with ScrollTrigger (no pin).

- [ ] **Step 1: Failing tests:**
  - `test_doors.py`:
    - `test_four_rooms_in_order`: `#doors a.room-col` count 4, `data-field` order `IDS`, hrefs `PAGES`, first `aria-label` `"Finance: enter room"`, `#doors h2` text `"Pick a room"`.
    - `test_hover_and_focus_open_a_column` (page): initially finance `is-open`; hover data → data `is-open`, finance not; focus leadership → leadership open; open column width > 2× a closed one.
    - `test_column_click_navigates` (page): `PF.navigate` stubbed; click data → `__nav == "data.html"`, `.room-veil` count 1; dispatch persisted `pageshow` → veil count 0, `.zooming` count 0, `body.leaving` absent.
    - `test_previews_follow_data`: finance column has 3 `.col-preview img`, all with `naturalWidth > 0` after scroll-into-view; leadership has 0 img and 3 `li`.
    - `test_counts_text`: finance `.col-counts` == `"6 certificates · 4 roles"`; leadership == `"5 roles"`.
    - `test_mobile_stack_and_tap` (mobile_page): no `.pin-spacer` anywhere; 4 `.col-body` visible after scrolling each; tap finance → finance.html.
    - `test_no_gsap_everything_visible` (offline_page): 4 columns and 4 `.col-body` visible, opacity 1; stats texts equal `["32","4","9","4"]`; story groups visible.
  - `test_review_fixes.py`: `test_keyboard_reaches_all_rooms` (Tab from finance visits data, audit-ai, leadership; `.room-cols` `data-active` ends `leadership`); `test_open_column_fits_short_laptop` (1280×600, scroll `#doors` to top: finance `.col-body` bottom ≤ innerHeight); contrast list adds `"#doors .sec-label"`, `".col-counts"` (light theme).
  - `test_home_sections.py`: `test_stats_match_data` (after scroll + 2s wait texts `["32","4","9","4"]`, labels as Task 1); `test_about_copy` (h2 text `"Turning numbers into clear decisions"`, link href LinkedIn).
  - `test_minor_fixes.py`: reduced-motion click on `a.room-col[data-field=data]` sets `body.leaving` then lands on data.html; hanging-CDN test expects 4 `a.room-col`.
- [ ] **Step 2: Run** `pytest tests/test_doors.py tests/test_home_sections.py -q` → FAIL.
- [ ] **Step 3: Implement** stats, about, columns, transition and CSS; delete door code/CSS.
- [ ] **Step 4: Run** `pytest tests -q -k "not glide and not anchor"` → PASS, then the anchor/glide tests in `test_motion.py` (they target `#doors`, which still exists) → PASS.
- [ ] **Step 5: Commit** `feat: stats, about and expanding room columns replace the doors`.

### Task 6: Story spacing, closing section and footer

**Files:**
- Modify: `assets/js/home.js` (`PF.initTimeline` label/heading only, `PF.initContact` rewrite), `assets/js/nav.js` (footer), `assets/css/home.css`, `assets/css/base.css`
- Test: `tests/test_home_hero.py` (`test_contact_links`, `test_footer`), `tests/test_timeline.py`, `tests/test_home_sections.py`

**Interfaces:**
- Consumes: `person.links`, `person.cv`, `person.name`, `.sec-label`, `.serif`.
- Produces:
  - `#story`: adds `p.sec-label` (`05 / My story`); `h2` text stays `"How I got here."`.
  - `#contact`: `.marquee` (`aria-hidden="true"`, two copies of `ANALYZING THE FUTURE • ` ×3 for a seamless CSS loop; paused under reduced motion; `overflow: hidden` on the section so the page never scrolls sideways); `.stars` decorative layer (CSS radial-gradient dots or one canvas; twinkle only with animation; dark dots in light theme); `p.sec-label` (`06 / Contact`); `h2` = `Let's build something <span class="serif">together</span>.`; `a.pass-card[data-contact=pass]` → LinkedIn, contains name, `Accounting @ UNDIP`, `Semarang, Indonesia`, tilts toward the pointer (max ~10°, pointer: fine only); `.contact-links`: `a.btn-gold[data-contact=linkedin]` "Connect on LinkedIn ↗", `a[data-contact=github]` "GitHub ↗", CV button only when `person.cv` is not a placeholder, email only when set (keep current logic).
  - Footer (`nav.js`): left `© 2026 Ahmad Hafidz Zein`, right links LinkedIn ↗ · GitHub ↗.

- [ ] **Step 1: Failing tests:**
  - `test_contact_links`: h2 text `"Let's build something together."`; `[data-contact=linkedin]` and `[data-contact=pass]` hrefs = LinkedIn; github href; still no email, no `mailto:`, no `.ph`, no `+62`.
  - `test_footer`: contains `© 2026 Ahmad Hafidz Zein` and a link to the LinkedIn URL.
  - `test_marquee_no_overflow` (page and mobile_page): `#contact .marquee` text contains `ANALYZING THE FUTURE`; `document.documentElement.scrollWidth <= innerWidth`.
  - `test_marquee_still_under_reduced_motion` (reduced_page): `.marquee` track `animationPlayState === "paused"` or `animationName === "none"`.
  - `test_timeline.py`: `#story .sec-label` text contains `My story`.
- [ ] **Step 2: Run** `pytest tests/test_home_hero.py tests/test_home_sections.py tests/test_timeline.py -q` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same → PASS.
- [ ] **Step 5: Commit** `feat: closing marquee, pass card and LinkedIn-first contact`.

### Task 7: Version bump, full run, visual check

**Files:** asset `?v=` in all 5 pages (via tool), `README.md` only if it describes the doors.

- [ ] **Step 1:** `python tools/bump_version.py` → prints new hash.
- [ ] **Step 2:** `pytest tests -q` → all pass, 0 failures; `page.console_errors` empty in shell test.
- [ ] **Step 3:** Browser check with a local static server: desktop 1440 and phone 390, dark and light; scroll the whole home page, hover each column, toggle the photo, click a column then Back; one room page to confirm the header. Screenshot for the user.
- [ ] **Step 4:** Update the README section on doors if present.
- [ ] **Step 5: Commit** `chore: bump asset version after the home redesign`.
