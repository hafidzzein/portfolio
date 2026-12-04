/* Home page sections: hero, doors, timeline, contact. */
(function () {
  var PF = (window.PF = window.PF || {});
  var L = function () { return PF.lib; };

  /* ---------- Hero ---------- */
  PF.initHero = function (data) {
    var host = document.getElementById("hero");
    if (!host) return;
    var p = data.person, lib = L();
    var photo = lib.isPlaceholder(p.photo.src)
      ? lib.ph(p.photo.src.label, "hero-photo")
      : '<img class="hero-photo" src="' + lib.esc(p.photo.src) + '" alt="' + lib.esc(p.photo.alt) + '">';
    var social = function (id, label, href) {
      return '<a data-social="' + id + '" href="' + lib.esc(href) + '" target="_blank" rel="noopener">' + label + ' <span aria-hidden="true">↗</span></a>';
    };
    var city = p.location.split(",")[0];

    host.innerHTML =
      '<span class="hero-mark" aria-hidden="true">' + lib.esc(p.shortName) + "</span>" +
      '<div class="container hero-grid">' +
        '<div class="hero-copy">' +
          '<p class="sec-label" data-hero-in><span>01</span> / Portfolio \'26</p>' +
          '<h1 class="serif" data-hero-in>' + lib.esc(p.name) + "</h1>" +
          '<p class="hero-role" data-hero-in>Aspiring ' +
            '<span class="role-wrap"><span class="role-card serif" aria-hidden="true">' + lib.esc(p.roles[0]) + "</span>" +
            '<span class="visually-hidden">' + lib.esc(p.roles.join(", ")) + "</span></span>" +
            ' <span class="hero-city">· ' + lib.esc(city) + ", Indonesia</span></p>" +
          '<p class="hero-lead" data-hero-in>' + lib.esc(p.headline) + "</p>" +
          '<div class="hero-ctas" data-hero-in>' +
            '<a class="btn-gold" href="#contact">Let\'s talk <span aria-hidden="true">→</span></a>' +
            '<a class="btn-ghost" href="#doors">See my work</a>' +
          "</div>" +
          '<p class="hero-socials" data-hero-in>' + social("linkedin", "LinkedIn", p.links.linkedin) + social("github", "GitHub", p.links.github) + "</p>" +
        "</div>" +
        '<div class="hero-visual" data-hero-in>' +
          '<button class="photo-card" type="button" aria-pressed="false" aria-label="Show photo in monochrome">' +
            photo +
            '<span class="tag tag-tl">' + lib.esc(p.handle || p.shortName) + "</span>" +
            '<span class="tag tag-tr">01 · Portrait</span>' +
            '<span class="tag tag-bottom">Click for monochrome</span>' +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="container hero-foot" data-hero-in><span>Scroll to explore ↓</span></div>';

    wirePhoto(host.querySelector(".photo-card"));

    var card = host.querySelector(".role-card");
    var i = 0, anim = PF.animEnabled && PF.animEnabled();
    setInterval(function () {
      i = lib.nextIndex(i, p.roles.length);
      var next = p.roles[i];
      if (!anim) { card.textContent = next; return; }
      window.gsap.timeline()
        .to(card, { rotationX: -90, opacity: 0, duration: 0.28, ease: "power2.in", transformOrigin: "50% 0%" })
        .add(function () { card.textContent = next; })
        .fromTo(card, { rotationX: 90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.42, ease: "back.out(1.6)" });
    }, 2600);

    if (anim) {
      window.gsap.from(host.querySelectorAll("[data-hero-in]"), {
        y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity"
      });
      if (window.ScrollTrigger) heroScroll(host);
    }
  };

  /* Hover previews monochrome (CSS); a click locks it. Right after a click the preview is held off,
     so switching back to colour is visible while the pointer is still on the photo. */
  function wirePhoto(card) {
    var hint = card.querySelector(".tag-bottom");
    var release = function () { card.classList.remove("held"); };
    card.addEventListener("click", function () {
      var mono = card.classList.toggle("is-mono");
      card.classList.add("held");
      card.setAttribute("aria-pressed", mono ? "true" : "false");
      card.setAttribute("aria-label", mono ? "Show photo in color" : "Show photo in monochrome");
      hint.textContent = mono ? "Monochrome · click for color" : "Click for monochrome";
    });
    card.addEventListener("pointerleave", release);
    card.addEventListener("blur", release);
  }

  /* Leaving the hero: layers travel at different speeds, so the page reads as having depth.
     Targets are wrappers or children the entrance tween above never touches. */
  function heroScroll(host) {
    var gsap = window.gsap;
    var q = function (s) { return host.querySelector(s); };
    gsap.matchMedia().add("(min-width: 768px)", function () {
      gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger: host, start: 0, end: "bottom top", scrub: 0.5 }
      })
        .to(q(".hero-copy"), { y: -140 }, 0)
        .to(q(".hero-copy"), { opacity: 0, duration: 0.75, ease: "power1.in" }, 0.05)
        .to(q(".photo-card"), { y: 110, scale: 0.9, rotation: 2.5 }, 0)
        .to(q(".hero-mark"), { x: -220, y: 150 }, 0)
        .to(q(".hero-foot span"), { opacity: 0, duration: 0.2 }, 0);
    });
  }

  /* ---------- Doors ---------- */
  function doorHTML(f) {
    var lib = L();
    return '<a class="door" href="' + lib.esc(f.page) + '" data-field="' + lib.esc(f.id) + '" aria-label="' + lib.esc(f.label) + ': open" style="--door:' + lib.esc(f.doorColor) + '">' +
      '<span class="door-room" aria-hidden="true"></span>' +
      '<span class="door-leaf" aria-hidden="true">' + // GSAP swings the leaf; CSS hover tilts the panel inside it
        '<span class="door-panel">' +
          '<span class="door-plaque">' + lib.esc(f.plaque) + "</span>" +
          '<span class="door-handle"></span>' +
          '<span class="door-keyhole"></span>' +
        "</span>" +
      "</span>" +
    "</a>";
  }

  function summaryHTML(f, i, n) {
    var lib = L();
    return '<div class="door-summary" data-field="' + lib.esc(f.id) + '">' +
      '<p class="door-count">0' + (i + 1) + " / 0" + n + "</p>" +
      "<h3>" + lib.esc(f.label) + "</h3>" +
      '<p class="door-text">' + lib.esc(f.summary) + "</p>" +
      '<ul class="door-highlights">' + f.highlights.map(function (h) { return "<li>" + lib.esc(h) + "</li>"; }).join("") + "</ul>" +
      '<a class="door-open" href="' + lib.esc(f.page) + '" tabindex="-1">Open the door <span aria-hidden="true">→</span></a>' +
    "</div>";
  }

  PF.navigate = function (href) { window.location.href = href; };

  var zoomState = null;
  // Back button restores this page from the bfcache with the zoom frozen at full scale: undo it.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.body.classList.remove("leaving");
    if (!zoomState) return;
    zoomState.tl.kill();
    window.gsap.set(zoomState.door, { clearProps: "transformOrigin" });
    window.gsap.set(zoomState.door, zoomState.restore);
    window.gsap.set(zoomState.leaf, { rotationY: zoomState.swing });
    if (PF.lenis) PF.lenis.start();
    zoomState.veil.remove();
    zoomState.door.classList.remove("zooming");
    zoomState = null;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });

  /* Entering a room: the leaf swings open, the camera walks through the gap, light fills the screen. */
  function zoomInto(door, href) {
    var gsap = window.gsap;
    var leaf = door.querySelector(".door-leaf");
    var restore = { scale: gsap.getProperty(door, "scale") };
    var swing = gsap.getProperty(leaf, "rotationY");
    var veil = document.createElement("div");
    veil.className = "door-veil";
    veil.style.setProperty("--door", getComputedStyle(door).getPropertyValue("--door"));
    document.body.appendChild(veil);
    door.classList.add("zooming");
    if (PF.lenis) PF.lenis.stop();
    var tl = gsap.timeline({ onComplete: function () { PF.navigate(href); } })
      .to(leaf, { rotationY: -112, duration: 0.75, ease: "power3.inOut" }, 0)
      .to(door, { scale: "*=7", transformOrigin: "62% 55%", duration: 0.8, ease: "power3.in" }, 0.3)
      .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.in" }, 0.65);
    zoomState = { tl: tl, door: door, leaf: leaf, swing: swing, veil: veil, restore: restore };
  }

  PF.initDoors = function (data) {
    var host = document.getElementById("doors");
    if (!host) return;
    var fields = data.fields, n = fields.length;
    host.dataset.active = fields[0].id;
    host.innerHTML =
      '<div class="doors-inner">' +
        '<div class="container doors-head">' +
          '<p class="eyebrow">What I do</p>' +
          '<h2 class="section-title">Four doors, four sides of me</h2>' +
          '<p class="doors-hint">Four rooms, four sides of my work. Pick a door.</p>' +
        "</div>" +
        '<div class="container doors-stage">' +
          fields.map(function (f, i) {
            return '<div class="door-slot" data-field="' + L().esc(f.id) + '">' + doorHTML(f) + summaryHTML(f, i, n) + "</div>";
          }).join("") +
        "</div>" +
      "</div>";

    var anim = PF.animEnabled && PF.animEnabled();

    host.querySelectorAll("a.door").forEach(function (door) {
      door.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var href = door.getAttribute("href");
        if (anim) { zoomInto(door, href); return; }
        // Reduced motion / no GSAP: a short fade instead of the zoom (spec §6).
        document.body.classList.add("leaving");
        setTimeout(function () { PF.navigate(href); }, 200);
      });
    });

    if (!anim || !window.ScrollTrigger) return;
    var gsap = window.gsap;
    var slots = gsap.utils.toArray(host.querySelectorAll(".door-slot"));
    var doors = slots.map(function (s) { return s.querySelector("a.door"); });
    var sums = slots.map(function (s) { return s.querySelector(".door-summary"); });
    var leaves = doors.map(function (d) { return d.querySelector(".door-leaf"); });
    var stage = host.querySelector(".doors-stage");

    var mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", function () {
      host.classList.add("sequenced");
      // opacity (not autoAlpha): hidden doors must stay focusable and readable by screen readers.
      gsap.set(slots.slice(1), { opacity: 0, y: 70 });

      // Arrival: heading and first door rise into place while the hero scrolls away.
      gsap.timeline({ scrollTrigger: { trigger: host, start: "top 85%", end: "top top", scrub: 0.5 } })
        .fromTo(host.querySelector(".doors-head"), { y: 70, opacity: 0 }, { y: 0, opacity: 1, ease: "power1.out" }, 0)
        .fromTo(stage, { y: 130, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, ease: "power1.out" }, 0.1);

      function syncState() {
        var t = tl.time();
        var idx = t >= 2.7 ? 3 : t >= 1.7 ? 2 : t >= 0.7 ? 1 : 0;
        var lineup = t >= 4.1;
        host.dataset.active = fields[idx].id;
        host.classList.toggle("lineup", lineup);
        slots.forEach(function (s, i) { s.classList.toggle("is-active", lineup || i === idx); });
      }

      // Lineup geometry, measured from untransformed layout (offset* ignore transforms).
      function geo(i) {
        var d = doors[i];
        var colW = stage.clientWidth / n;
        var targetH = Math.min(stage.clientHeight * 0.78, (colW - 28) * (d.offsetHeight / d.offsetWidth));
        var s = targetH / d.offsetHeight;
        var cx = colW * (i + 0.5), cy = stage.clientHeight - targetH / 2;
        return { x: cx - (d.offsetLeft + d.offsetWidth / 2), y: cy - (d.offsetTop + d.offsetHeight / 2), s: s };
      }

      var tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onUpdate: syncState, // on the timeline, so state follows the scrub catch-up, not just scroll events
        scrollTrigger: {
          trigger: host, start: "top top", end: "+=450%", pin: true, scrub: 0.6,
          invalidateOnRefresh: true
        }
      });

      // Each door swings open onto its lit room, then the next one rises into place.
      for (var i = 1; i < n; i++) {
        tl.to(leaves[i - 1], { rotationY: -100, duration: 0.7 }, i - 0.85)
          .to(slots[i - 1], { opacity: 0, y: -70, scale: 1.06, duration: 0.5 }, i - 0.45)
          .to(slots[i], { opacity: 1, y: 0, duration: 0.6 }, i - 0.45);
      }
      tl.to(sums[n - 1], { opacity: 0, y: 30, duration: 0.35 }, 3.5) // y, not x: x pushed past the viewport edge
        .set(sums.slice(0, n - 1), { opacity: 0 }, 3.6)
        .to(slots, { opacity: 1, y: 0, scale: 1, duration: 0.55 }, 3.6)
        .to(leaves, { rotationY: 0, duration: 0.55 }, 3.6);
      doors.forEach(function (d, i) {
        tl.to(d, {
          x: function () { return geo(i).x; }, y: function () { return geo(i).y; },
          scale: function () { return geo(i).s; }, transformOrigin: "50% 50%", duration: 0.8
        }, 3.6 + i * 0.07);
      });
      tl.to({}, { duration: 1.0 }); // hold the lineup so visitors can pick a door
      syncState();

      // Keyboard: focusing a door scrolls the pin to that door's moment so it is visible.
      var onFocus = doors.map(function (d, i) {
        var fn = function () {
          var st = tl.scrollTrigger;
          if (!st || host.classList.contains("lineup")) return;
          var target = st.start + (i / tl.duration()) * (st.end - st.start) + 2;
          PF.jumpTo ? PF.jumpTo(target) : window.scrollTo({ top: target, behavior: "auto" });
        };
        d.addEventListener("focus", fn);
        return fn;
      });

      return function () {
        doors.forEach(function (d, i) { d.removeEventListener("focus", onFocus[i]); });
        slots.forEach(function (s) { s.classList.remove("is-active"); });
        host.classList.remove("sequenced", "lineup");
      };
    });

    // boot may run after "load" already fired (it waits for GSAP), so refresh now in that case.
    if (document.readyState === "complete") window.ScrollTrigger.refresh();
    else window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  };

  /* ---------- Timeline ---------- */
  PF.initTimeline = function (data) {
    var host = document.getElementById("story");
    if (!host) return;
    var lib = L();
    var groups = lib.groupTimelineByYear(data.timeline);
    var yearText = function (g) { return lib.isPlaceholder(g.year) ? "20??" : String(g.year); };
    var colorOf = function (id) { var f = id && lib.fieldById(data, id); return f ? lib.esc(f.doorColor) : "var(--gold)"; };

    host.innerHTML =
      '<div class="container story-grid">' +
        '<div class="story-side">' +
          '<p class="eyebrow">My story</p>' +
          "<h2 class=\"section-title\">How I got here.</h2>" +
          '<p class="story-year" aria-hidden="true">' + yearText(groups[0]) + "</p>" +
        "</div>" +
        '<div class="story-rail">' +
          '<span class="story-line" aria-hidden="true"><span class="story-progress"></span></span>' +
          groups.map(function (g) {
            var ph = lib.isPlaceholder(g.year);
            return '<div class="year-group" data-year="' + (ph ? "ph" : g.year) + '">' +
              '<h3 class="group-year">' + (ph ? lib.ph(g.year.label, "ph-inline") : g.year) + "</h3>" +
              g.entries.map(function (e) {
                return '<article class="story-item" style="--dot:' + colorOf(e.fieldId) + '">' +
                  '<p class="story-when">' + (e.month ? lib.esc(e.month) + " " : "") + (ph ? lib.ph(g.year.label, "ph-inline") : g.year) + "</p>" +
                  "<h4>" + lib.textOrPh(e.title) + "</h4>" +
                  '<p class="story-org">' + lib.textOrPh(e.org) + "</p>" +
                "</article>";
              }).join("") +
            "</div>";
          }).join("") +
        "</div>" +
      "</div>";

    if (!(PF.animEnabled && PF.animEnabled() && window.ScrollTrigger)) return;
    var gsap = window.gsap;
    var yearEl = host.querySelector(".story-year");
    var current = yearEl.textContent;

    function setYear(txt) {
      if (txt === current) return;
      current = txt;
      gsap.killTweensOf(yearEl);
      gsap.timeline()
        .to(yearEl, { yPercent: -40, opacity: 0, duration: 0.18, ease: "power2.in" })
        .add(function () { yearEl.textContent = txt; })
        .fromTo(yearEl, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.32, ease: "power3.out" });
    }

    host.querySelectorAll(".year-group").forEach(function (el, i) {
      window.ScrollTrigger.create({
        trigger: el, start: "top center", end: "bottom center",
        onToggle: function (self) { if (self.isActive) setYear(yearText(groups[i])); }
      });
      gsap.from(el.querySelectorAll(".story-item"), {
        y: 24, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.06, clearProps: "transform,opacity",
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      });
    });

    gsap.fromTo(host.querySelector(".story-progress"), { scaleY: 0 }, {
      scaleY: 1, ease: "none", transformOrigin: "50% 0%",
      scrollTrigger: { trigger: host.querySelector(".story-rail"), start: "top center", end: "bottom center", scrub: true }
    });
  };

  /* ---------- Contact ---------- */
  PF.initContact = function (data) {
    var host = document.getElementById("contact");
    if (!host) return;
    var lib = L(), links = data.person.links;
    var email = !links.email ? ""
      : lib.isPlaceholder(links.email)
      ? lib.ph(links.email.label, "contact-link", 'data-contact="email"')
      : '<a class="contact-link" data-contact="email" href="mailto:' + lib.esc(links.email) + '">' + lib.esc(links.email) + "</a>";
    var cv = lib.isPlaceholder(data.person.cv) ? ""
      : '<a class="btn-ghost" data-cv href="' + lib.esc(data.person.cv) + '" download>Download CV</a>';

    host.innerHTML =
      '<div class="container contact-inner">' +
        '<p class="eyebrow"><span class="dot" aria-hidden="true"></span>Open to internships & collaboration</p>' +
        "<h2>Got a project? Let's talk.</h2>" +
        '<p class="contact-lead">Finance, data or audit work, internships, or just a question about something here: send me a message and I\'ll get back to you.</p>' +
        '<div class="contact-links">' +
          '<a class="contact-link" data-contact="linkedin" href="' + lib.esc(links.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' +
          '<a class="contact-link" data-contact="github" href="' + lib.esc(links.github) + '" target="_blank" rel="noopener">GitHub ↗</a>' +
          email + cv +
        "</div>" +
      "</div>";
  };
})();
