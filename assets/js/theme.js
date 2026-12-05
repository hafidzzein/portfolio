/* Theme controller + the sun-moon switch in the header. Theme lives on <html data-theme>, persisted as localStorage "pf-theme". */
(function () {
  var PF = (window.PF = window.PF || {});
  var KEY = "pf-theme";

  PF.instantAnimate = function (origin, toTheme, apply) { apply(); return Promise.resolve(); };

  /* Reduced motion / no GSAP: switch immediately, but let colours crossfade briefly (spec §6). */
  PF.fadeAnimate = function (origin, toTheme, apply) {
    var root = document.documentElement;
    root.classList.add("theme-fade");
    apply();
    return new Promise(function (res) {
      setTimeout(function () { root.classList.remove("theme-fade"); res(); }, 350);
    });
  };

  /* The new theme opens in a circle from the switch while the old one stays visible around it.
     The browser does the compositing (View Transitions), so nothing blanks out. Others get the crossfade. */
  PF.revealAnimate = function (origin, toTheme, apply) {
    if (!document.startViewTransition) return PF.fadeAnimate(origin, toTheme, apply);
    var root = document.documentElement;
    var far = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y));
    root.style.setProperty("--vt-x", origin.x + "px");
    root.style.setProperty("--vt-y", origin.y + "px");
    root.style.setProperty("--vt-r", Math.ceil(far) + "px");
    root.classList.add("theme-vt");
    var transition = document.startViewTransition(apply);
    transition.ready.catch(function () {}); // skipped (e.g. hidden tab): the theme is applied anyway
    var done = function () { root.classList.remove("theme-vt"); };
    return transition.finished.then(done, done);
  };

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

  /* A sun-moon switch inside the header capsule. The new theme opens from wherever it sits. */
  PF.initThemeSwitch = function (controller) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-switch";
    btn.setAttribute("role", "switch");
    btn.setAttribute("aria-label", "Light theme");
    btn.innerHTML = '<span class="switch-knob" aria-hidden="true"><i></i></span>';
    var nav = document.querySelector("#nav .nav-inner");
    if (nav) nav.insertBefore(btn, nav.querySelector(".nav-cta, .nav-toggle"));
    else document.body.appendChild(btn);

    function show(theme) { btn.setAttribute("aria-checked", theme === "light" ? "true" : "false"); }
    show(controller.get());

    btn.addEventListener("click", function () {
      if (controller.isAnimating()) return;
      var r = btn.getBoundingClientRect();
      show(controller.get() === "dark" ? "light" : "dark"); // the knob answers at once
      controller.toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 }).then(show);
    });
    return btn;
  };

  PF.initTheme = function () {
    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    var animate = PF.animEnabled && PF.animEnabled() ? PF.revealAnimate : PF.fadeAnimate;
    PF.theme = PF.createThemeController({ storage: storage, animate: animate });
    PF.initThemeSwitch(PF.theme);
  };
})();
