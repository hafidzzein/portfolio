/* Home: "Events & milestones". Photos drift in from both sides of a heading that stays put while they pass;
   a tap opens a viewer with the caption. The photos and captions live in data.js (gallery). */
(function () {
  var PF = (window.PF = window.PF || {});
  var animated = function () { return !!(PF.animEnabled && PF.animEnabled() && window.ScrollTrigger); };
  var ARROW = function (flip) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="' + (flip ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") +
      '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  function cardHTML(it, i, data) {
    var lib = PF.lib, f = it.fieldId ? lib.fieldById(data, it.fieldId) : null;
    var meta = [it.when, f && f.label].filter(Boolean).join(" · ");
    return '<li class="gal-item"><button class="gal-card" type="button" data-i="' + i + '" aria-haspopup="dialog" aria-label="' + lib.esc("Open photo: " + it.title + (meta ? ", " + meta.replace(/ · /g, ", ") : "")) + '">' +
      '<span class="gal-frame"><img src="' + lib.esc(it.src) + '" alt="" width="' + it.w + '" height="' + it.h + '" loading="lazy" decoding="async" style="object-position:' + lib.esc(it.pos || "50% 50%") + '"></span>' +
      '<span class="gal-cap"><span class="gal-meta">' + lib.esc(meta) + '</span><span class="gal-title">' + lib.esc(it.title) + '</span>' +
      '<span class="gal-open" aria-hidden="true">Open <span>↗</span></span></span></button></li>';
  }

  /* ---------- Viewer ---------- */
  function makeViewer(items, data) {
    var lib = PF.lib, cur = 0, opener = null;
    var d = document.createElement("dialog");
    d.className = "lb";
    d.setAttribute("aria-label", "Photo viewer");
    d.setAttribute("data-lenis-prevent", "");
    d.innerHTML =
      '<figure class="lb-fig"><div class="lb-stage"><img class="lb-img" alt="">' +
        '<button class="lb-nav lb-prev" type="button" aria-label="Previous photo">' + ARROW(true) + "</button>" +
        '<button class="lb-nav lb-next" type="button" aria-label="Next photo">' + ARROW(false) + "</button>" +
        '<button class="lb-close" type="button" aria-label="Close viewer"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>' +
        '<figcaption class="lb-cap"><span class="lb-meta"></span><strong class="lb-title"></strong><span class="lb-text"></span><span class="lb-count" aria-live="polite"></span></figcaption></figure>';
    document.body.appendChild(d);
    var img = d.querySelector(".lb-img"), q = function (s) { return d.querySelector(s); };

    function show(i) {
      cur = (i + items.length) % items.length;
      var it = items[cur], f = it.fieldId ? lib.fieldById(data, it.fieldId) : null;
      img.src = it.src;
      img.alt = it.alt || it.title;
      q(".lb-meta").textContent = [it.when, f && f.label].filter(Boolean).join(" · ");
      q(".lb-title").textContent = it.title;
      q(".lb-text").textContent = it.text || "";
      q(".lb-count").textContent = cur + 1 + " / " + items.length;
      [cur + 1, cur - 1].forEach(function (n) { new Image().src = items[(n + items.length) % items.length].src; }); // warm the neighbours
    }

    function open(i, from) {
      if (document.querySelector("dialog[open]")) return;
      opener = from || document.activeElement;
      show(i);
      d.showModal();
      if (PF.lenis) PF.lenis.stop();
      q(".lb-close").focus();
    }

    d.addEventListener("close", function () {
      if (PF.lenis) PF.lenis.start();
      var back = document.querySelector('.gal-card[data-i="' + cur + '"]') || opener; // the card of the photo you ended on
      if (back && back.focus) back.focus({ preventScroll: false });
    });
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.classList.contains("lb-stage")) { d.close(); return; }
      var b = e.target.closest && e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("lb-close")) d.close();
      else if (b.classList.contains("lb-prev")) show(cur - 1);
      else if (b.classList.contains("lb-next")) show(cur + 1);
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
    });
    return open;
  }

  PF.initGallery = function (data) {
    var host = document.getElementById("gallery");
    if (!host) return;
    var items = data.gallery || [];
    if (!items.length) { host.remove(); return; }
    host.className = "home-section gal";
    host.innerHTML =
      '<div class="container"><div class="gal-stage" style="--rows:' + Math.ceil(items.length / 2) + '">' +
        '<div class="gal-head">' +
          '<p class="sec-label"><span>08</span> / Events &amp; milestones</p>' +
          '<h2 class="display">Moments from the <span class="punch">lab</span> and the field</h2>' +
          '<p class="gal-lead">Bloomberg sessions at FEB UNDIP, and the EECC events I helped run. Open any photo for the full note.</p>' +
          '<p class="gal-hint">' + (items.length < 10 ? "0" : "") + items.length + " featured frames</p>" +
        "</div>" +
        '<ul class="gal-cards" role="list">' + items.map(function (it, i) { return cardHTML(it, i, data); }).join("") + "</ul>" +
      "</div></div>";

    if (PF.addRain) PF.addRain(host, true); // stars climbing behind the photos, like the falling ones in My story
    var open = makeViewer(items, data);
    host.querySelector(".gal-cards").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".gal-card");
      if (b) open(Number(b.dataset.i), b);
    });

    if (!animated()) return;
    var gsap = window.gsap, cards = host.querySelectorAll(".gal-item");
    // Scrubbed on every screen: each photo slides in from its own side as you scroll. The phone travels less.
    var drift = function (dx, dy) {
      Array.prototype.forEach.call(cards, function (li, i) {
        gsap.from(li, {
          x: i % 2 ? dx : -dx, y: dy, opacity: 0, ease: "none",
          scrollTrigger: { trigger: li, start: "top 96%", end: "top 66%", scrub: 0.5 }
        });
      });
    };
    gsap.matchMedia()
      .add("(min-width: 1100px)", function () { drift(150, 70); })
      .add("(min-width: 768px) and (max-width: 1099px)", function () { drift(100, 50); })
      .add("(max-width: 767px)", function () { drift(56, 36); });
  };
})();
