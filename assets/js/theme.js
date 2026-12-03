/* Theme controller + lamp cord. Theme lives on <html data-theme>, persisted as localStorage "pf-theme". */
(function () {
  var PF = (window.PF = window.PF || {});
  var KEY = "pf-theme";
  var BG = { dark: "#0e0e10", light: "#f3ede2" };

  PF.instantAnimate = function (origin, toTheme, apply) { apply(); return Promise.resolve(); };

  PF.createThemeController = function (opts) {
    var storage = opts.storage, animate = opts.animate || PF.instantAnimate;
    var root = opts.root || document.documentElement;
    var inflight = null;

    function get() { return root.dataset.theme === "light" ? "light" : "dark"; }

    function toggle(origin) {
      if (inflight) return inflight;
      var to = get() === "dark" ? "light" : "dark";
      var applied = false;
      function apply() {
        if (applied) return;
        applied = true;
        root.dataset.theme = to;
        try { if (storage) storage.setItem(KEY, to); } catch (e) { /* storage blocked: theme still applies */ }
      }
      var run;
      try { run = Promise.resolve(animate(origin || { x: 0, y: 0 }, to, apply)); }
      catch (e) { run = Promise.resolve(); }
      inflight = run.catch(function () {}).then(function () { apply(); inflight = null; return to; });
      return inflight;
    }

    return { get: get, toggle: toggle, isAnimating: function () { return !!inflight; } };
  };

  PF.initLampCord = function (controller) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lamp-cord";
    btn.setAttribute("aria-label", "Toggle light/dark theme");
    btn.innerHTML = '<span class="cord-line" aria-hidden="true"></span><span class="cord-knob" aria-hidden="true"></span>';
    document.body.appendChild(btn);
    var knob = btn.querySelector(".cord-knob");

    btn.addEventListener("click", function () {
      var r = knob.getBoundingClientRect();
      var origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      if (PF.animEnabled && PF.animEnabled() && !controller.isAnimating()) {
        window.gsap.fromTo(btn, { y: 0 }, { y: 22, duration: 0.16, ease: "power2.in", yoyo: true, repeat: 1 });
      }
      controller.toggle(origin);
    });
    return btn;
  };

  PF.initTheme = function () {
    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    var animate = PF.animEnabled && PF.animEnabled() && PF.playInk
      ? function (o, t, apply) { return PF.playInk({ x: o.x, y: o.y, color: BG[t] }, apply); }
      : PF.instantAnimate;
    PF.theme = PF.createThemeController({ storage: storage, animate: animate });
    PF.initLampCord(PF.theme);
  };
})();
