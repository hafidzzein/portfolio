function mk(opts) {
  opts = opts || {};
  const root = { dataset: {} };
  const store = {};
  const storage = opts.throwing
    ? { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } }
    : { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  let pending = null;
  const animate = (origin, toTheme, apply) => {
    if (!opts.manual) { apply(); return Promise.resolve(); }
    return new Promise(res => { pending = () => { apply(); res(); }; });
  };
  const c = PF.createThemeController({ storage, animate, root });
  return { c, root, store, finish: () => pending && pending() };
}

test("defaults to dark", () => { assertEqual(mk().c.get(), "dark"); });
test("toggle applies and persists", async () => { const m = mk(); assertEqual(await m.c.toggle({x:0,y:0}), "light");
  assertEqual(m.root.dataset.theme, "light"); assertEqual(m.store["pf-theme"], "light"); });
test("toggle back to dark", async () => { const m = mk(); await m.c.toggle({x:0,y:0});
  assertEqual(await m.c.toggle({x:0,y:0}), "dark"); assertEqual(m.store["pf-theme"], "dark"); });
test("toggle ignored while animating", async () => { const m = mk({manual: true});
  const p1 = m.c.toggle({x:0,y:0}); const p2 = m.c.toggle({x:0,y:0}); assert(p1 === p2, "same promise");
  assert(m.c.isAnimating(), "animating"); m.finish(); await p1;
  assertEqual(m.c.get(), "light"); assertEqual(m.store["pf-theme"], "light"); assert(!m.c.isAnimating()); });
test("storage that throws still toggles", async () => { const m = mk({throwing: true});
  assertEqual(await m.c.toggle({x:0,y:0}), "light"); });
test("instantAnimate applies synchronously", async () => { let n = 0;
  await PF.instantAnimate({x:0,y:0}, "light", () => n++); assertEqual(n, 1); });
