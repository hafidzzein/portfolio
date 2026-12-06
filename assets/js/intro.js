/* The opening screen: a pass card drops in, counts 000 to 100, tears off its stub, then the curtain lifts.
   Home page only, once per browser tab session, and never with reduced motion or without GSAP.
   index.html decides early (an inline script adds html.intro-on) so the page never flashes before it. */
(function () {
  var PF = (window.PF = window.PF || {});
  var COUNT = 1.1; // seconds of counting
  var waiting = [];
  /* Run fn once the curtain starts to lift (straight away when no opening screen is playing). */
  PF.afterIntroLift = function (fn) { if (PF.introActive) waiting.push(fn); else fn(); };
  var pad = function (n) { return (n < 10 ? "00" : n < 100 ? "0" : "") + n; };

  PF.runIntro = function (animated, data) {
    var el = document.querySelector("div.intro");
    var root = document.documentElement;
    if (!el) return;
    if (!root.classList.contains("intro-on")) { el.remove(); return; }
    try { window.sessionStorage.setItem("pf-intro", "1"); } catch (e) { /* storage blocked: it just plays again next time */ }
    if (!animated || !window.gsap) { root.classList.remove("intro-on"); el.remove(); return; }

    var p = (data && data.person) || {};
    el.querySelector(".intro-name").textContent = p.name || "";
    var ticket = el.querySelector(".intro-ticket"), stub = el.querySelector(".intro-stub");
    var count = el.querySelector(".intro-count"), line = el.querySelector(".intro-line");
    var box = { v: 0 };
    function paint() {
      count.textContent = pad(Math.round(box.v));
      line.style.transform = "scaleX(" + box.v / 100 + ")";
    }
    paint();
    var g = window.gsap, lifted = false;
    PF.introActive = true;
    g.set(ticket, { yPercent: -160, rotation: -7, opacity: 1 });
    var tl = g.timeline();
    function lift() { // curtain up: leaves faster than it arrived, and the page underneath is usable at once
      if (lifted) return;
      lifted = true;
      PF.introActive = false;
      waiting.splice(0).forEach(function (fn) { fn(); });
      root.classList.remove("intro-on");
      el.classList.add("leaving");
      g.to(el, { yPercent: -100, duration: 0.55, ease: "power3.in", onComplete: function () { el.remove(); } });
    }
    tl.to(ticket, { yPercent: 0, rotation: 0, duration: 0.9, ease: "bounce.out" })
      .to(box, { v: 100, duration: COUNT, ease: "power2.inOut", onUpdate: paint }, 0.35)
      .to(stub, { x: 90, y: 70, rotation: 24, opacity: 0, duration: 0.45, ease: "power2.in" })
      .add(lift, "+=0.1");
    // Never make anyone wait: a click, tap or key skips straight to the curtain.
    function skip() { tl.kill(); box.v = 100; paint(); lift(); }
    el.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
  };
})();
