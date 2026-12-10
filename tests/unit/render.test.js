/* Renderers must escape every data value, including labels, kinds and colours. */
const EVIL = '"><img src=x onerror="window.__xss=1">';

function fakeData() {
  const d = JSON.parse(JSON.stringify({
    person: { name: "N", timeZone: "Asia/Jakarta" },
    fields: [{ id: "finance", label: "A & B " + EVIL, page: "finance.html", doorColor: "red" + EVIL,
      plaque: "P", summary: "S", highlights: ["h"],
      items: [{ kind: "cert" + EVIL, title: "T", org: "O", date: "D", desc: "x", tags: [], link: null, image: null }] }],
    timeline: [{ year: 2026, month: "Jan", title: "T", org: "O", fieldId: "finance" }]
  }));
  return d;
}

function mount(id) {
  let el = document.getElementById(id);
  if (!el) { el = document.createElement(id === "field" ? "main" : "div"); el.id = id; document.body.appendChild(el); }
  el.innerHTML = "";
  return el;
}

test("nav escapes field labels", () => {
  window.__xss = 0;
  const host = mount("nav");
  PF.initNav(fakeData(), null);
  assert(!window.__xss && !host.querySelector("img:not(.nav-mark), img[onerror]"), "img injected into nav");
  assert(host.textContent.includes("A & B"), "label text kept");
});
test("timeline escapes door colour in style attribute", () => {
  const host = mount("story");
  PF.initTimeline(fakeData());
  assert(!host.querySelector("img"), "img injected into timeline");
});

/* Rooms: section dispatch and the shared detail dialog. */
function roomData(display) {
  const d = fakeData();
  d.fields[0].items = [
    { kind: "cert", title: "C1", org: "O", date: "D", desc: "x", tags: [], link: "https://x.test/c1", image: null },
    { kind: "role", title: "R1", org: "O", date: "D", desc: "x", tags: [], link: null, image: null }
  ];
  if (display) d.fields[0].display = display;
  return d;
}
const headings = host => [...host.querySelectorAll(".field-section > h2")].map(h => h.textContent);

/* Registers fake renderers on PF.rooms for one test, then puts back whatever was there. */
function withRooms(fakes, fn) {
  const before = Object.keys(fakes).map(k => [k, Object.getOwnPropertyDescriptor(PF.rooms, k)]);
  Object.assign(PF.rooms, fakes);
  try { fn(); } finally {
    before.forEach(([k, d]) => { if (d) Object.defineProperty(PF.rooms, k, d); else delete PF.rooms[k]; });
  }
}

test("field sections default to the grid without display", () => {
  const host = mount("field");
  PF.initFieldPage(roomData(), "finance");
  assertEqual(headings(host), ["Certificates", "Experience"]);
  assertEqual(host.querySelectorAll(".item-grid > .item-card[data-item]").length, 2);
});
test("a display kind without a renderer keeps the grid", () => {
  const host = mount("field");
  PF.initFieldPage(roomData({ certs: "not-built" }), "finance");
  assert(!PF.rooms.has("not-built") && !PF.rooms.has("grid"), "unregistered kinds reported as present");
  assertEqual(headings(host), ["Certificates", "Experience"]);
  assertEqual(host.querySelectorAll(".item-card[data-item]").length, 2);
});
test("a registered renderer draws and wires its section; ticker adds no Experience section", () => {
  const host = mount("field");
  const wired = [];
  withRooms({
    fake: {
      html: (field, items) => '<div class="fake-room">' + PF.lib.esc(field.id + ":" + items.map(i => i.title).join()) + "</div>",
      wire: (root, field, items) => wired.push([root.querySelector(".fake-room").textContent, root.tagName, field.id, items.length])
    },
    ticker: { html: () => "" }
  }, () => PF.initFieldPage(roomData({ certs: "fake", roles: "ticker" }), "finance"));
  assertEqual(headings(host), ["Certificates"]);
  assertEqual(host.querySelector(".fake-room").textContent, "finance:C1");
  assertEqual(host.querySelectorAll(".item-card").length, 0);
  assertEqual(wired, [["finance:C1", "SECTION", "finance", 1]]);
});

test("openDetail escapes data and reuses one dialog", () => {
  window.__xss = 0;
  const item = { kind: "cert", title: "T" + EVIL, org: "O" + EVIL, date: "D", desc: "x" + EVIL, tags: [], link: "https://x.test/" + EVIL, image: { src: "a.png" + EVIL, alt: "A" + EVIL } };
  const btn = document.body.appendChild(document.createElement("button"));
  PF.rooms.openDetail(item, btn); PF.rooms.openDetail(item, btn);
  assertEqual(document.querySelectorAll("dialog.room-detail").length, 1);
  assert(!window.__xss && !document.querySelector("dialog.room-detail img[onerror]"));
  document.querySelector("dialog.room-detail").close();
  btn.remove();
});
test("openDetail replaces the content when another item is opened", () => {
  const base = { tags: [], org: "O", date: "D", desc: "x" };
  const first = Object.assign({}, base, { kind: "cert", title: "First", link: "https://x.test/first", image: { src: "first.png", alt: "First image" } });
  const second = Object.assign({}, base, { kind: "role", title: "Second", org: "Org 2", date: "Date 2", desc: "Desc 2", link: null, image: null });
  const btn = document.body.appendChild(document.createElement("button"));
  const dlg = PF.rooms.openDetail(first, btn);
  assert(dlg.open, "dialog not open");
  assertEqual(dlg.querySelector("img.item-img").getAttribute("alt"), "First image");
  assertEqual(dlg.querySelector("img.item-img").getAttribute("loading"), "lazy");
  assertEqual(dlg.querySelector("a.cred-link").getAttribute("aria-label"), "Verify credential: First");
  const again = PF.rooms.openDetail(second, btn);
  assert(again === dlg && again.open, "second item opened another dialog");
  assertEqual(document.querySelectorAll("dialog.room-detail").length, 1);
  assertEqual([...dlg.querySelectorAll("h3")].map(h => h.textContent), ["Second"]);
  assertEqual(["meta", "date", "desc"].map(c => dlg.querySelector("." + c).textContent), ["Org 2", "Date 2", "Desc 2"]);
  assert(!dlg.querySelector("img") && !dlg.querySelector("a.cred-link"), "first item's content left behind");
  dlg.close();
  btn.remove();
});

test("SQL lab escapes data, on load and after switching tabs", () => {
  window.__xss = 0;
  const q = n => ({ question: "Q" + n + EVIL, sql: "SELECT '" + n + "' <b>" + EVIL, title: "T" + EVIL, note: "N" + EVIL,
    scale: "0-100", rows: [["L" + EVIL, "S" + EVIL, 10]], takeaway: "K" + EVIL });
  const host = mount("field");
  host.innerHTML = PF.rooms.sqlLab.html({ lab: [q(1), q(2)] });
  PF.rooms.sqlLab.wire(host);
  const check = n => {
    assert(!host.querySelector("img, b"), "markup injected on tab " + n);
    assertEqual([".sql-title", ".sql-note", ".sql-takeaway", ".lbl small"].map(s => host.querySelector(s).textContent),
      ["T", "N", "K", "S"].map(c => c + EVIL));
    assertEqual(host.querySelector("[role=tab][aria-selected=true]").textContent, "Q" + n + EVIL);
  };
  check(1);
  assertEqual(host.querySelector(".sql-code").textContent, q(1).sql);
  host.querySelectorAll("[role=tab]")[1].click();
  check(2);
  assertEqual(host.querySelector(".sql-code").textContent, q(2).sql);
  host.innerHTML = "";
});

test("folders sort roles by start, draw each year they touch, and escape data", () => {
  window.__xss = 0;
  const role = (title, start, end, tab) => ({ kind: "role", title: title, org: "O" + EVIL, date: "D" + EVIL, desc: "x" + EVIL,
    tags: [], link: null, image: null, start: start, end: end, tab: tab });
  const host = mount("field");
  const data = roomData({ roles: "folders" });
  data.fields[0].items = [role("R2", "2026-02", "2026-02", "Short"), role("R1" + EVIL, "2025-11", "2026-01")];
  PF.initFieldPage(data, "finance");
  const all = (root, s) => [...root.querySelectorAll(s)].map(e => e.textContent);
  assertEqual(all(host, ".fo-name"), ["R1" + EVIL, "Short"]);
  assertEqual(all(host, ".fo-tab .fo-date"), ["Nov 2025 – Jan 2026", "Feb 2026"]);
  const sheets = host.querySelectorAll(".fo-sheet");
  assertEqual(all(sheets[0], ".fo-year"), ["2025", "2026"]);
  assertEqual(all(sheets[0], ".fo-month.on"), ["Nov", "Dec", "Jan"]);
  assertEqual([sheets[0], sheets[1]].map(s => s.querySelector(".fo-stamp").textContent), ["3 months", "1 month"]);
  host.querySelectorAll(".fo-tab")[1].click();
  assert(sheets[1].classList.contains("is-open") && !sheets[0].classList.contains("is-open"), "second folder did not open");
  assert(!window.__xss && !host.querySelector("img"), "data injected into the folders");
});

test("mergeImported puts new items first and ignores broken ones", () => {
  const data = { fields: [{ id: "a", items: [{ kind: "project", title: "P" }, { kind: "cert", title: "Old" }] }] };
  const cert = (title, extra) => ({ field: "a", item: Object.assign({ kind: "cert", title: title, org: "O", date: "D", desc: "" }, extra) });
  PF.lib.mergeImported(data, [
    cert("One", { link: "javascript:alert(1)" }), cert("Two", { link: "https://x.test/y" }),
    cert("Bad", { link: "https://klc2.kemenkeu.go.id/z" }),
    { field: "nope", item: { kind: "cert", title: "Lost" } },
    { field: "a", item: { kind: "role", title: "NoMonths" } },
    { field: "a", item: { kind: "role", title: "Job", start: "2027-01", end: "2027-02" } }, null
  ]);
  const items = data.fields[0].items;
  assertEqual(items.map(i => i.title), ["P", "One", "Two", "Bad", "Old", "Job"]);
  assertEqual(items.slice(1, 4).map(i => i.link), [null, "https://x.test/y", null]);
  assertEqual([items[1].image, items[1].tags, items[1].code], [null, [], null]);
});
