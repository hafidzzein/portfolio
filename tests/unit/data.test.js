const D = () => window.PORTFOLIO;

test("fields: ids in order, pages match ids", () => {
  assertEqual(D().fields.map(f => f.id), ["finance", "data", "audit-ai", "leadership"]);
  D().fields.forEach(f => assertEqual(f.page, f.id + ".html", f.id));
});
test("fields: door colors", () => {
  assertEqual(D().fields.map(f => f.doorColor), ["#1f3a6b", "#4a3d5c", "#5a7a63", "#a4532a"]);
});
test("roles", () => {
  assertEqual(D().person.roles, ["Financial Analyst", "Business Analyst", "Data Analyst", "Auditor"]);
});
test("each field has 4-5 highlights and at least one item", () => {
  D().fields.forEach(f => {
    assert(f.highlights.length >= 4 && f.highlights.length <= 5, f.id + " highlights " + f.highlights.length);
    assert(f.items.length >= 1, f.id + " items");
  });
});
test("no phone number anywhere", () => {
  assert(!/(\+62|\b08)\d{7,}/.test(JSON.stringify(D())), "phone-like number found");
});
test("data field has SQL project with r value and repo", () => {
  const f = PF.lib.fieldById(D(), "data");
  const p = f.items.find(i => i.kind === "project" && i.desc.includes("−0.54"));
  assert(p, "SQL project missing");
  assertEqual(p.link, "https://github.com/hafidzzein/sql-datacamp-project");
});
test("audit-ai field has ClearAudit project", () => {
  const f = PF.lib.fieldById(D(), "audit-ai");
  assert(f.items.some(i => i.kind === "project" && i.title === "ClearAudit"));
});
test("placeholders registered", () => {
  const ph = PF.lib.listPlaceholders(D());
  ["person.photo.src", "person.links.email", "person.cv"].forEach(p => assert(ph.includes(p), "missing " + p));
});
test("timeline has a placeholder-year entry", () => {
  assert(D().timeline.some(e => PF.lib.isPlaceholder(e.year)));
});
test("contact links exact", () => {
  assertEqual(D().person.links.linkedin, "https://www.linkedin.com/in/hafidzzeinn");
  assertEqual(D().person.links.github, "https://github.com/hafidzzein");
});
