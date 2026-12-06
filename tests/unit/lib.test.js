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
test("esc escapes HTML", () => {
  assertEqual(PF.lib.esc(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
});
test("ph renders a labelled placeholder span", () => {
  assertEqual(PF.lib.ph("Photo <1>", "hero-photo"), '<span class="ph hero-photo" data-ph-label="Photo &lt;1&gt;"></span>');
});
test("textOrPh passes text through escaped, renders placeholders inline", () => {
  assertEqual(PF.lib.textOrPh("A & B"), "A &amp; B");
  assertEqual(PF.lib.textOrPh(PF.lib.PH("Date")), '<span class="ph ph-inline" data-ph-label="Date"></span>');
});
test("fieldById finds and misses", () => {
  const d = {fields: [{id: "finance"}, {id: "data"}]};
  assertEqual(PF.lib.fieldById(d, "data"), {id: "data"});
  assertEqual(PF.lib.fieldById(d, "nope"), undefined);
});

test("itemTime reads the last month of a date, a role's end, or -1", () => {
  const T = PF.lib.itemTime;
  assertEqual(T({kind: "cert", date: "Sep 2026"}), 2026 * 12 + 8);
  assertEqual(T({kind: "cert", date: "Mar 2026 – May 2026"}), 2026 * 12 + 4);
  assertEqual(T({kind: "role", end: "2025-11", date: "x"}), 2025 * 12 + 10);
  assertEqual(T({kind: "cert", date: "soon"}), -1);
});
test("homeStats counts the site data", () => {
  const s = PF.lib.homeStats(window.PORTFOLIO);
  assertEqual(s.map(x => x.value), [32, 4, 9, 4]);
  assertEqual(s.map(x => x.label), ["Certificates", "Bloomberg certifications", "Roles & committees", "Fields of work"]);
});
test("roomPreview: newest certificate images, else newest roles", () => {
  const c = (title, date, img) => ({kind: "cert", title, date, image: img ? {src: title} : null});
  const field = {items: [c("a", "Jan 2025", 1), c("b", "Mar 2026", 1), c("c", "Feb 2026", 0), c("d", "Dec 2025", 1), c("e", "Jul 2024", 1)]};
  const p = PF.lib.roomPreview(field, 3);
  assertEqual([p.kind, p.items.map(i => i.title)], ["images", ["b", "d", "a"]]);
  const r = PF.lib.roomPreview({items: [{kind: "role", title: "old", end: "2025-02"}, {kind: "role", title: "new", end: "2025-11"}]}, 3);
  assertEqual([r.kind, r.items.map(i => i.title)], ["roles", ["new", "old"]]);
  const real = id => PF.lib.roomPreview(PF.lib.fieldById(window.PORTFOLIO, id), 3);
  assertEqual([real("finance").kind, real("finance").items.length, real("leadership").kind], ["images", 3, "roles"]);
});
test("fieldCounts counts certificates and roles", () => {
  assertEqual(PF.lib.fieldCounts(PF.lib.fieldById(window.PORTFOLIO, "finance")), {certs: 6, roles: 4});
});
test("allCerts: every certificate with its room, newest first", () => {
  const data = {fields: [{id: "a", items: [{kind: "cert", title: "old", date: "Jan 2025"}, {kind: "role", title: "r"}]},
                         {id: "b", items: [{kind: "cert", title: "new", date: "Mar 2026"}]}]};
  assertEqual(PF.lib.allCerts(data).map(x => [x.item.title, x.field.id]), [["new", "b"], ["old", "a"]]);
});
test("toolUsage: matches tags or issuer, drops unused tools", () => {
  const data = {tools: [{name: "Py", tag: "Python"}, {name: "Camp", org: "DataCamp"}, {name: "Unused", tag: "Nope"}],
    fields: [{id: "a", items: [{kind: "cert", title: "c", org: "DataCamp", date: "Jan 2025", tags: ["Python"]},
                               {kind: "role", title: "r", org: "X", date: "Mar 2026", tags: ["Python"]}]}]};
  const u = PF.lib.toolUsage(data);
  assertEqual(u.map(x => [x.tool.name, x.uses.map(y => y.item.title), x.fields]), [["Py", ["r", "c"], ["a"]], ["Camp", ["c"], ["a"]]]);
});
test("collabText: the note a visitor pastes into LinkedIn", () => {
  assertEqual(PF.lib.collabText("Zein", {name: " Sari ", org: "", topic: "Internship", message: " Hello. "}),
    "Hi Zein, I'm Sari.\nTopic: Internship\n\nHello.");
});

test("filterJump: all words must match, label hits first, empty query keeps all", () => {
  const items = [{label: "Tools", keys: "stack skills"}, {label: "Certificates", keys: "proof tools"}, {label: "Contact", keys: "hire"}];
  assertEqual(PF.lib.filterJump(items, "").length, 3);
  assertEqual(PF.lib.filterJump(items, "tools").map(i => i.label), ["Tools", "Certificates"]);
  assertEqual(PF.lib.filterJump(items, "con hire").map(i => i.label), ["Contact"]);
  assertEqual(PF.lib.filterJump(items, "zzz").length, 0);
});
