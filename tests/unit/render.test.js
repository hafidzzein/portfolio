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
  assert(!host.querySelector("img"), "img injected into nav");
  assert(host.textContent.includes("A & B"), "label text kept");
});
test("timeline escapes door colour in style attribute", () => {
  const host = mount("story");
  PF.initTimeline(fakeData());
  assert(!host.querySelector("img"), "img injected into timeline");
});
