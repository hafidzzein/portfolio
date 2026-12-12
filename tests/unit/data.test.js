const D = () => window.PORTFOLIO;

test("fields: ids in order, pages match ids", () => {
  assertEqual(D().fields.map(f => f.id), ["finance", "data", "audit", "ai", "leadership"]);
  D().fields.forEach(f => assertEqual(f.page, f.id + ".html", f.id));
});
test("fields: door colors", () => {
  assertEqual(D().fields.map(f => f.doorColor), ["#3e5b87", "#654f7f", "#316847", "#0f6f7a", "#804b33"]);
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
  assertEqual(p.link, "https://github.com/hafidzzein/student-mental-health-sql");
  assert(p.desc.includes("201 international") && !p.desc.includes("286 international"), p.desc);
});
test("no ClearAudit anywhere", () => {
  assert(!/clearaudit|expense/i.test(JSON.stringify(D())));
});
test("only the CV is still a placeholder; email is hidden", () => {
  assertEqual(PF.lib.listPlaceholders(D()), ["person.cv"]);
  assertEqual(D().person.links.email, null);
  assertEqual(D().person.photo.src, "assets/img/profile.jpg");
});
test("no claim about the trading challenge that was not attended", () => {
  assert(!/trading challenge/i.test(JSON.stringify(D())));
});
test("timeline ends with the 2024 UNDIP entry", () => {
  const last = D().timeline[D().timeline.length - 1];
  assertEqual(last.year, 2024);
  assert(last.title.includes("Universitas Diponegoro"), last.title);
});
test("the taxation certificate carries no verify link", () => {
  const item = D().fields.flatMap(f => f.items).find(i => i.title.startsWith("Taxation Basics"));
  assertEqual(item.link, null);
});
test("31 certificates carry their own local image", () => {
  const certs = D().fields.flatMap(f => f.items).filter(i => i.kind === "cert" && i.image);
  assertEqual(certs.length, 31);
  assertEqual(new Set(certs.map(c => c.image.src)).size, 31);
  certs.forEach(c => {
    assert(c.image.src.startsWith("assets/img/certs/"), c.image.src);
    assertEqual(c.image.alt, c.title + " certificate");
  });
});
test("credential links are unique https urls", () => {
  const links = D().fields.flatMap(f => f.items).filter(i => i.kind === "cert" && i.link).map(i => i.link);
  assertEqual(links.length, 30);
  assertEqual(new Set(links).size, 30);
  links.forEach(l => assert(l.startsWith("https://") && !l.includes("utm_") && !l.includes("linkedin.com"), l));
});
test("contact links exact", () => {
  assertEqual(D().person.links.linkedin, "https://www.linkedin.com/in/hafidzzeinn");
  assertEqual(D().person.links.github, "https://github.com/hafidzzein");
});
test("every field declares how its sections display", () => {
  assertEqual(D().fields.map(f => f.display), [
    { certs: "terminal", roles: "ticker" }, { certs: "grid", roles: "grid" },
    { certs: "workpapers", roles: "grid" }, { certs: "chat", roles: "grid" },
    { certs: "grid", roles: "folders" }]);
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
