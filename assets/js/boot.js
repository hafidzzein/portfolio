/* Per-page entry point. Loaded last (defer). Decides .anim, then wires every module that exists. */
(function () {
  var PF = (window.PF = window.PF || {});

  PF.animEnabled = function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !!window.gsap && !reduce;
  };

  var anim = PF.animEnabled();
  if (anim) {
    document.documentElement.classList.add("anim");
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
  }

  var data = window.PORTFOLIO;
  var fieldId = document.body.dataset.field || null;
  var call = function (name) {
    var fn = PF[name];
    if (typeof fn === "function") fn.apply(null, Array.prototype.slice.call(arguments, 1));
  };

  call("initNav", data, fieldId);
  call("initTheme");

  if (fieldId) {
    call("initFieldPage", data, fieldId);
  } else {
    call("initHero", data);
    call("initDoors", data);
    call("initTimeline", data);
    call("initContact", data);
  }
})();
