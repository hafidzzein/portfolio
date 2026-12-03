/* Smooth scrolling with Lenis, desktop mouse/trackpad only. Touch devices and reduced motion keep
   the native scroll. boot.js calls this only when animation is on and Lenis actually loaded. */
(function () {
  var PF = (window.PF = window.PF || {});

  PF.initSmooth = function () {
    if (PF.lenis || !window.Lenis || !(PF.animEnabled && PF.animEnabled())) return;
    if (!(window.matchMedia && window.matchMedia("(pointer: fine)").matches)) return;
    var nav = document.getElementById("nav");
    var lenis = new window.Lenis({
      lerp: 0.085,           // lower = longer glide
      anchors: { offset: -(nav ? nav.offsetHeight : 0), duration: 1.4 }
    });
    // One clock for Lenis, GSAP and ScrollTrigger, so pinned scenes never lag a frame behind.
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    window.gsap.ticker.lagSmoothing(0);
    PF.lenis = lenis;
  };

  /* Same-page links glide even without Lenis (touch screens). With Lenis, its own anchor handling runs. */
  PF.initAnchors = function () {
    document.addEventListener("click", function (e) {
      if (PF.lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || !a.hash || a.pathname !== window.location.pathname) return;
      var target = document.getElementById(a.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      var nav = document.getElementById("nav");
      var top = target.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight : 0);
      window.scrollTo({ top: top, behavior: "smooth" });
      try { window.history.pushState(null, "", a.hash); } catch (err) { /* file:// may refuse */ }
    });
  };

  /* Jump the page to y at once, keeping Lenis in step. */
  PF.jumpTo = function (y) {
    if (PF.lenis) PF.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "auto" });
  };
})();
