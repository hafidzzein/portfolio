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
test("fieldById finds and misses", () => {
  const d = {fields: [{id: "finance"}, {id: "data"}]};
  assertEqual(PF.lib.fieldById(d, "data"), {id: "data"});
  assertEqual(PF.lib.fieldById(d, "nope"), undefined);
});
