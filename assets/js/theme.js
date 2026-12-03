/* Theme controller + lamp cord. Theme lives on <html data-theme>, persisted as localStorage "pf-theme". */
(function () {
  var PF = (window.PF = window.PF || {});
  var KEY = "pf-theme";
  var BG = { dark: "#0e0e10", light: "#f3ede2" };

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
    var PULL = 30, MAX = 70; // px: drag past PULL toggles, cord stretches at most MAX
    var drag = null, suppressClick = false;

    function knobCenter() {
      var r = knob.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    btn.addEventListener("click", function () {
      if (suppressClick) { suppressClick = false; return; } // the drag already toggled
      if (PF.animEnabled && PF.animEnabled() && !controller.isAnimating()) {
        window.gsap.fromTo(btn, { y: 0 }, { y: 22, duration: 0.16, ease: "power2.in", yoyo: true, repeat: 1 });
      }
      controller.toggle(knobCenter());
    });

    // Drag the cord down like a real lamp pull (spec §5.3: click or drag down).
    btn.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      drag = { y0: e.clientY, dy: 0, id: e.pointerId };
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* not all pointers support capture */ }
    });
    btn.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, Math.min(MAX, e.clientY - drag.y0));
      btn.style.transition = "none";
      btn.style.transform = "translateY(" + drag.dy + "px)";
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var pulled = drag.dy >= PULL;
      drag = null;
      btn.style.transition = "transform .25s cubic-bezier(.2,.7,.2,1)";
      btn.style.transform = "";
      if (pulled) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 400); // no click follows if released off the button
        controller.toggle(knobCenter());
      }
    }
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    return btn;
  };

  PF.initTheme = function () {
    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    var animate = PF.animEnabled && PF.animEnabled() && PF.playInk
      ? function (o, t, apply) { return PF.playInk({ x: o.x, y: o.y, color: BG[t] }, apply); }
      : PF.fadeAnimate;
    PF.theme = PF.createThemeController({ storage: storage, animate: animate });
    PF.initLampCord(PF.theme);
  };
})();
