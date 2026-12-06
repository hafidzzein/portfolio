/* Per-page entry point. Loaded last (defer). Waits briefly for GSAP (loader.js), decides .anim once,
   then wires every module that exists. A slow or dead CDN only costs the animations, never the content. */
(function () {
  var PF = (window.PF = window.PF || {});
  var GSAP_WAIT = 800; // ms: after this the page renders without animation
  var decided = null;

  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  // Cached once boot decides, so a GSAP file arriving late can't switch modes mid-page.
  PF.animEnabled = function () {
    if (decided !== null) return decided;
    return !!(window.gsap && window.ScrollTrigger) && !reduced();
  };

  function start(ready) {
    decided = !!(ready && window.gsap && window.ScrollTrigger) && !reduced();
    if (decided) {
      document.documentElement.classList.add("anim");
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    var data = window.PORTFOLIO;
    var fieldId = document.body.dataset.field || null;
    var call = function (name) {
      var fn = PF[name];
      if (typeof fn === "function") fn.apply(null, Array.prototype.slice.call(arguments, 1));
    };

    if (!fieldId) call("runIntro", decided, data); // before the hero, which waits for the curtain
    call("initNav", data, fieldId);
    call("initTheme");

    if (fieldId) {
      call("initFieldPage", data, fieldId);
    } else {
      call("initHero", data);
      call("initStats", data);
      call("initAbout", data);
      call("initDoors", data);
      call("initCerts", data);
      call("initTools", data);
      call("initTimeline", data);
      call("initGallery", data);
      call("initContact", data);
      call("initClosing", data);
    }

    call("initExtras", data);
    if (decided) call("initAnchors");
    // After the pins exist, so Lenis measures the final page height.
    if (decided && PF.lenisReady) PF.lenisReady.then(function (ok) { if (ok) call("initSmooth"); });
  }

  var timeout = new Promise(function (res) { setTimeout(function () { res(false); }, GSAP_WAIT); });
  Promise.race([PF.gsapReady || Promise.resolve(false), timeout])
    .catch(function () { return false; })
    .then(start);
})();
