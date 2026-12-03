/* Loads GSAP + ScrollTrigger (and Lenis, optional) without blocking the page. PF.gsapReady resolves true when both
   arrived, false on any failure. It never rejects. boot.js waits for it only briefly. */
(function () {
  var PF = (window.PF = window.PF || {});
  var CDN = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";

  // async=false on an injected script: downloads in parallel, runs in insertion order, never blocks parsing.
  function load(src) {
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }

  PF.gsapReady = Promise.all([load(CDN + "gsap.min.js"), load(CDN + "ScrollTrigger.min.js")])
    .then(function (ok) { return ok[0] && ok[1] && !!(window.gsap && window.ScrollTrigger); })
    .catch(function () { return false; });

  PF.lenisReady = load("https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js")
    .then(function (ok) { return ok && !!window.Lenis; });
})();
