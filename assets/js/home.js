/* Home page sections: hero, stats, about, rooms, timeline, contact. */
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
      '<span class="hero-glyphs" aria-hidden="true"></span>' +
      '<div class="container hero-grid">' +
        '<div class="hero-copy">' +
          '<p class="sec-label" data-hero-in><span>01</span> / Portfolio \'26</p>' +
          '<h1 class="punch" data-hero-in>Hi, I\'m ' + lib.esc(p.shortName) + ".</h1>" +
          '<p class="hero-role" data-hero-in>Aspiring ' +
            '<span class="role-wrap"><span class="role-card punch" aria-hidden="true">' + lib.esc(p.roles[0]) + "</span>" +
            '<span class="visually-hidden">' + lib.esc(p.roles.join(", ")) + "</span></span>" +
            ' <span class="hero-city">' + lib.esc(city) + ", Indonesia</span></p>" +
          '<p class="hero-lead" data-hero-in>' + lib.esc(p.lead || p.headline) + "</p>" +
          '<div class="hero-ctas" data-hero-in>' +
            '<a class="btn-gold" href="#contact">Let\'s talk <span aria-hidden="true">→</span></a>' +
            '<a class="btn-ghost" href="#doors">See my work</a>' +
          "</div>" +
          '<p class="hero-socials" data-hero-in>' + social("linkedin", "LinkedIn", p.links.linkedin) + social("instagram", "Instagram", p.links.instagram) + social("github", "GitHub", p.links.github) + "</p>" +
        "</div>" +
        '<div class="hero-visual" data-hero-in><div class="hang-drift"><div class="hang">' +
          '<span class="strap" aria-hidden="true"></span><span class="clip" aria-hidden="true"></span><span class="ring" aria-hidden="true"></span>' +
          '<div class="flip" role="button" tabindex="0" aria-label="Flip card to the logo side"><div class="flip-inner">' +
          '<div class="photo-card">' +
            '<span class="slot" aria-hidden="true"></span>' +
            '<span class="photo-frame">' +
              photo +
              '<span class="tag tag-tl">' + lib.esc(p.handle || p.shortName) + "</span>" +
              '<span class="tag tag-tr">01 · Portrait</span>' +
              '<span class="tag tag-bottom">Tap to flip · pull me ⇄</span>' +
            "</span>" +
          "</div>" +
          '<div class="card-back" aria-hidden="true">' +
            '<span class="slot"></span>' +
            '<img class="card-logo" src="assets/img/logo.svg" alt="" width="112" height="112" draggable="false">' +
            '<span class="back-name punch">' + lib.esc(p.shortName) + "</span>" +
            '<span class="back-meta">Portfolio · \'26</span>' +
          "</div>" +
          "</div></div>" +
        "</div>" +
        "</div></div>" +
      "</div>" +
      '<div class="container hero-foot" data-hero-in><span>Scroll to explore ↓</span></div>';

    wireFlip(host.querySelector(".flip"), !!(PF.animEnabled && PF.animEnabled()));
    wireLanyard(host.querySelector(".hero-visual"), host.querySelector(".flip"));

    heroGlyphs(host.querySelector(".hero-glyphs"), !!(PF.animEnabled && PF.animEnabled()));

    var anim = PF.animEnabled && PF.animEnabled();
    typeRoles(host.querySelector(".role-card"), p.roles, !!anim);

    if (anim) {
      // Held back while the opening screen plays, then released as the curtain lifts.
      var held = !!PF.introActive;
      var enter = window.gsap.from(host.querySelectorAll("[data-hero-in]"), {
        y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity", paused: held
      });
      if (held && PF.afterIntroLift) PF.afterIntroLift(function () { enter.play(); });
      if (window.ScrollTrigger) heroScroll(host);
    }
  };

  var TYPE = 75, WIPE = 40, HOLD = 1800, GAP = 250; // ms per typed letter, per wiped letter, full word, empty line

  /* "Aspiring ..." types one role, rests with a blinking caret, wipes it and types the next.
     Without animation the whole word is simply swapped. */
  function typeRoles(card, roles, anim) {
    var i = 0;
    if (!anim) {
      setInterval(function () { i = L().nextIndex(i, roles.length); card.textContent = roles[i]; }, 2600);
      return;
    }
    var n = roles[0].length, wiping = true;
    card.classList.add("resting");
    function step() {
      if (document.hidden) { setTimeout(step, HOLD); return; }
      card.classList.remove("resting");
      n += wiping ? -1 : 1;
      card.textContent = roles[i].slice(0, n);
      var wait = wiping ? WIPE : TYPE;
      if (wiping && n === 0) { wiping = false; i = L().nextIndex(i, roles.length); wait = GAP; }
      else if (!wiping && n === roles[i].length) { wiping = true; wait = HOLD; card.classList.add("resting"); }
      setTimeout(step, wait);
    }
    setTimeout(step, HOLD);
  }

  /* A field of monospace characters behind the hero copy. At rest they barely show; with motion allowed,
     a few catch the light several times a second, so about twenty glint at once. The timer stops while
     the hero is off screen. */
  var CELL_W = 30, CELL_H = 26, FILL = 0.7; // one character per cell, most cells taken
  var BLINK_EVERY = 130, BLINK_COUNT = 3, LIT_FOR = 900; // ms, characters per tick, ms
  function heroGlyphs(el, anim) {
    if (!el) return;
    var chars = "01ABXZ+-=#$%<>/:".split("");
    var any = function (list) { return list[Math.floor(Math.random() * list.length)]; };
    var cols = Math.ceil((el.clientWidth || window.innerWidth) / CELL_W);
    var rows = Math.ceil((el.clientHeight || window.innerHeight) / CELL_H);
    var cells = [], frag = document.createDocumentFragment();
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (Math.random() > FILL) continue;
        var span = document.createElement("span");
        span.textContent = any(chars);
        span.style.left = (c * (100 / cols)) + "%";
        span.style.top = (r * (100 / rows)) + "%";
        frag.appendChild(span);
        cells.push(span);
      }
    }
    el.appendChild(frag);
    if (!anim || !cells.length) return;

    function blink() {
      var cell = any(cells);
      if (cell.classList.contains("lit")) return;
      cell.textContent = any(chars);
      cell.classList.add("lit");
      if (Math.random() < 0.3) cell.classList.add("white");
      setTimeout(function () { cell.classList.remove("lit", "white"); }, LIT_FOR);
    }
    var seen = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { seen = entries[0].isIntersecting; }).observe(el.parentNode);
    }
    setInterval(function () {
      if (document.hidden || !seen) return;
      for (var i = 0; i < BLINK_COUNT; i++) blink();
    }, BLINK_EVERY);
  }

  var FLIP_EVERY = 5000; // ms between automatic turns
  var SWIPE = 30;        // px sideways that counts as a swipe

  /* The pass turns around: by itself every few seconds, or with a tap or click, a sideways scroll or Enter.
     Dragging it pulls the lanyard instead (wireLanyard). */
  function wireFlip(flip, auto) {
    var inner = flip.querySelector(".flip-inner"), front = flip.querySelector(".photo-card"), back = flip.querySelector(".card-back");
    var turn = 0, timer = null;
    var wheelSum = 0, wheelDone = false, wheelRest = null;

    // Every turn restarts the countdown, so an automatic flip never lands right on top of a manual one.
    function schedule() {
      clearTimeout(timer);
      if (!auto) return; // reduced motion / no GSAP: the card only turns when asked
      timer = setTimeout(function () {
        if (flip.classList.contains("pulling") || document.hidden) schedule();
        else settle(turn + 180);
      }, FLIP_EVERY);
    }

    function settle(deg) {
      turn = deg;
      var flipped = Math.abs(Math.round(deg / 180)) % 2 === 1;
      inner.style.transform = "rotateY(" + deg + "deg)";
      flip.classList.toggle("is-flipped", flipped);
      front.setAttribute("aria-hidden", flipped ? "true" : "false");
      back.setAttribute("aria-hidden", flipped ? "false" : "true");
      flip.setAttribute("aria-label", flipped ? "Flip card to the photo side" : "Flip card to the logo side");
      schedule();
    }

    flip.addEventListener("click", function () {
      if (flip.pulled) return; // the end of a pull, not a tap
      settle(turn + 180);
    });
    flip.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (!e.repeat) settle(turn + 180);
    });


    // Trackpad or tilt wheel: one turn per gesture, however long its momentum lasts.
    flip.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scrolling stays with the page
      e.preventDefault();
      e.stopPropagation();
      clearTimeout(wheelRest);
      wheelRest = setTimeout(function () { wheelSum = 0; wheelDone = false; }, 250);
      if (wheelDone) return;
      wheelSum += e.deltaX;
      if (Math.abs(wheelSum) < SWIPE) return;
      wheelDone = true;
      settle(turn + (wheelSum > 0 ? -180 : 180));
    }, { passive: false });

    schedule();
  }

  /* Leaving the hero: layers travel at different speeds, so the page reads as having depth.
     Targets are wrappers or children the entrance tween above never touches. */
  function heroScroll(host) {
    var gsap = window.gsap;
    var q = function (s) { return host.querySelector(s); };
    // Same movement on every screen; the phone just travels less.
    var move = function (k) {
      gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger: host, start: 0, end: "bottom top", scrub: 0.5 }
      })
        .to(q(".hero-copy"), { y: -140 * k }, 0)
        .to(q(".hero-copy"), { opacity: 0, duration: 0.75, ease: "power1.in" }, 0.05)
        .to(q(".hang-drift"), { y: 110 * k, scale: 0.9, rotation: 2.5 }, 0)
        .to(q(".hero-glyphs"), { y: 60 * k, opacity: 0.4 }, 0)
        .to(q(".hero-foot span"), { opacity: 0, duration: 0.2 }, 0);
    };
    gsap.matchMedia()
      .add("(min-width: 768px)", function () { move(1); })
      .add("(max-width: 767px)", function () { move(0.5); });
  }

  /* Count a number up once when it scrolls into view. The final value is what the markup already says. */
  function countUp(el) {
    var end = Number(el.dataset.value), box = { v: 0 };
    el.textContent = "0";
    window.gsap.to(box, {
      v: end, duration: 1.4, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: function () { el.textContent = Math.round(box.v); },
      onComplete: function () { el.textContent = String(end); }
    });
  }

  function reveal(targets, trigger) {
    window.gsap.from(targets, {
      y: 48, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: "transform,opacity",
      scrollTrigger: { trigger: trigger, start: "top 85%", once: true }
    });
  }

  var animated = function () { return !!(PF.animEnabled && PF.animEnabled() && window.ScrollTrigger); };

  /* ---------- Stats ---------- */
  PF.initStats = function (data) {
    var host = document.getElementById("stats");
    if (!host) return;
    var lib = L();
    host.className = "home-section";
    host.innerHTML =
      '<div class="container"><p class="sec-label"><span>02</span> / In numbers</p><div class="stat-grid">' +
        lib.homeStats(data).map(function (s) {
          return '<div class="stat"><p class="stat-num punch" data-value="' + s.value + '">' + s.value + "</p>" +
            '<p class="stat-label">' + lib.esc(s.label) + "</p></div>";
        }).join("") +
      "</div></div>";
    if (!animated()) return;
    reveal(host.querySelectorAll(".stat"), host);
    host.querySelectorAll(".stat-num").forEach(countUp);
  };

  /* ---------- About ---------- */
  PF.initAbout = function (data) {
    var host = document.getElementById("about");
    if (!host) return;
    var lib = L(), about = data.person.about;
    if (!about) return;
    host.className = "home-section";
    host.innerHTML =
      '<div class="container about-grid">' +
        "<div>" +
          '<p class="sec-label"><span>03</span> / About</p>' +
          '<h2 class="display">' + lib.esc(about.title) + ' <span class="punch">' + lib.esc(about.titleEm) + "</span></h2>" +
        "</div>" +
        '<div class="about-side"><p class="about-text">' + lib.esc(about.text) + "</p>" +
          '<a class="btn-ghost" data-about-linkedin href="' + lib.esc(data.person.links.linkedin) + '" target="_blank" rel="noopener">Connect on LinkedIn <span aria-hidden="true">↗</span></a>' +
        "</div>" +
      "</div>";
    if (animated()) reveal(host.querySelectorAll(".about-grid > div"), host);
  };

  /* ---------- Rooms ---------- */
  var plural = function (n, word) { return n + " " + word + (n === 1 ? "" : "s"); };

  function previewHTML(f) {
    var lib = L(), p = lib.roomPreview(f, 3);
    if (p.kind === "images") {
      return '<span class="col-preview" data-count="' + p.items.length + '">' + p.items.map(function (it) {
        return '<img src="' + lib.esc(it.image.src) + '" alt="' + lib.esc(it.image.alt) + '" loading="lazy">';
      }).join("") + "</span>";
    }
    return '<span class="col-preview"><ul>' + p.items.map(function (it) {
      return "<li><b>" + lib.esc(it.title) + "</b><small>" + lib.esc(it.date) + "</small></li>";
    }).join("") + "</ul></span>";
  }

  function columnHTML(f, i) {
    var lib = L(), n = lib.fieldCounts(f);
    var counts = [n.certs && plural(n.certs, "certificate"), n.roles && plural(n.roles, "role")].filter(Boolean).join(" · ");
    return '<a class="room-col" href="' + lib.esc(f.page) + '" data-field="' + lib.esc(f.id) + '" aria-label="' + lib.esc(f.label) + ': enter room" style="--room:' + lib.esc(f.doorColor) + '">' +
      '<span class="col-num">0' + (i + 1) + "</span>" +
      '<span class="col-name" aria-hidden="true">' + lib.esc(f.label) + "</span>" +
      previewHTML(f) +
      '<div class="col-body"><h3 class="punch">' + lib.esc(f.label) + "</h3>" +
        '<p class="col-summary">' + lib.esc(f.summary) + "</p>" +
        '<p class="col-counts">' + counts + "</p>" +
        '<span class="col-enter">Enter room <span aria-hidden="true">→</span></span>' +
      "</div>" +
    "</a>";
  }

  PF.navigate = function (href) { window.location.href = href; };

  var zoomState = null;
  // Back button restores this page from the bfcache with the transition frozen at its end: undo it.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.body.classList.remove("leaving");
    if (!zoomState) return;
    zoomState.tl.kill();
    window.gsap.set(zoomState.col, { clearProps: "transform" });
    zoomState.veil.remove();
    zoomState.col.classList.remove("zooming");
    zoomState = null;
    if (PF.lenis) PF.lenis.start();
  });

  /* Entering a room: the column lifts and its colour grows from its own outline to fill the screen. */
  function enterRoom(col, href) {
    if (zoomState) return; // already on the way into a room
    var gsap = window.gsap, r = col.getBoundingClientRect();
    var veil = document.createElement("div");
    veil.className = "room-veil";
    veil.style.setProperty("--room", col.style.getPropertyValue("--room"));
    document.body.appendChild(veil);
    col.classList.add("zooming");
    if (PF.lenis) PF.lenis.stop();
    var from = "inset(" + r.top + "px " + (window.innerWidth - r.right) + "px " + (window.innerHeight - r.bottom) + "px " + r.left + "px round 22px)";
    var tl = gsap.timeline({ onComplete: function () { PF.navigate(href); } })
      .to(col, { scale: 1.04, duration: 0.3, ease: "power2.out" }, 0)
      .fromTo(veil, { clipPath: from, opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, 0.05)
      .to(veil, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.55, ease: "power3.inOut" }, 0.1);
    zoomState = { tl: tl, col: col, veil: veil };
  }

  PF.initDoors = function (data) {
    var host = document.getElementById("doors");
    if (!host) return;
    host.className = "home-section";
    host.innerHTML =
      '<div class="container">' +
        '<div class="rooms-head"><p class="sec-label"><span>04</span> / What I do</p>' +
          '<h2 class="display">Pick a <span class="punch">room</span></h2></div>' +
        '<div class="room-cols">' + data.fields.map(columnHTML).join("") + "</div>" +
        '<div class="room-nav">' +
          '<button type="button" class="room-prev" aria-label="Previous room">‹</button>' +
          '<button type="button" class="room-next" aria-label="Next room">›</button>' +
        "</div>" +
      "</div>";

    var row = host.querySelector(".room-cols");
    var cols = Array.prototype.slice.call(row.querySelectorAll("a.room-col"));
    var anim = animated();

    // Phones, tablets and narrow windows: one tap opens a room, the next one enters it.
    // Phones show the rooms as a card carousel; tablets and narrow windows keep the columns.
    var wide = window.matchMedia("(min-width: 900px) and (hover: hover)");
    var phone = window.matchMedia("(max-width: 767px)");
    var compact = function () { return !wide.matches; };
    function layout() {
      row.classList.toggle("carousel", phone.matches);
      row.classList.toggle("compact", compact() && !phone.matches);
    }
    layout();
    [wide, phone].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener("change", layout);
      else mq.addListener(layout);
    });

    function open(col) {
      var at = cols.indexOf(col), n = cols.length;
      row.dataset.active = col.dataset.field;
      cols.forEach(function (c, i) {
        c.classList.toggle("is-open", c === col);
        // Place in the carousel: 0 in front, -1 and 1 at the sides, the rest hidden behind (wraps around).
        var d = ((i - at) % n + n) % n;
        if (d > n / 2) d -= n;
        c.dataset.offset = Math.abs(d) > 1 ? "far" : String(d);
      });
    }
    function step(by) {
      var at = cols.indexOf(row.querySelector(".is-open"));
      open(cols[(at + by + cols.length) % cols.length]);
    }
    host.querySelector(".room-prev").addEventListener("click", function () { step(-1); });
    host.querySelector(".room-next").addEventListener("click", function () { step(1); });

    // A sideways swipe on the carousel turns it; a swipe never counts as a tap on a card.
    var swipe = null, swiped = false;
    row.addEventListener("pointerdown", function (e) { swiped = false; swipe = row.classList.contains("carousel") ? { x: e.clientX, y: e.clientY } : null; });
    row.addEventListener("pointerup", function (e) {
      if (!swipe) return;
      var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; step(dx < 0 ? 1 : -1); }
    });
    row.addEventListener("pointercancel", function () { swipe = null; });
    row.addEventListener("click", function (e) { if (swiped) { swiped = false; e.preventDefault(); e.stopPropagation(); } }, true);
    if (cols.length) open(cols[0]);

    // Opening a room in the phone stack: heights ease over, and the opened room stays below the header.
    function openCompact(col) {
      var before = cols.map(function (c) { return c.offsetHeight; });
      open(col);
      var stacked = getComputedStyle(row).flexDirection === "column";
      function settle() {
        if (stacked && col.getBoundingClientRect().top < 70) col.scrollIntoView({ block: "start" });
        if (anim) window.ScrollTrigger.refresh();
      }
      if (!anim || !stacked) { settle(); return; }
      cols.forEach(function (c, i) {
        if (c.offsetHeight === before[i]) return;
        window.gsap.killTweensOf(c, "height");
        window.gsap.fromTo(c, { height: before[i] }, { height: c.offsetHeight, duration: 0.4, ease: "power2.inOut", clearProps: "height", onComplete: c === col ? settle : null });
      });
    }

    cols.forEach(function (col) {
      // pointermove, not mouseenter: a column that slides under a resting pointer must not steal the keyboard's choice.
      col.addEventListener("pointermove", function (e) { if (!compact() && e.pointerType !== "touch" && row.dataset.active !== col.dataset.field) open(col); });
      // A tap focuses the link before it clicks it, so remember how the room was when the finger came down.
      var pressedOpen = null;
      col.addEventListener("pointerdown", function () { pressedOpen = col.classList.contains("is-open"); });
      col.addEventListener("pointercancel", function () { pressedOpen = null; });
      col.addEventListener("focus", function () { if (pressedOpen === null) { if (compact()) openCompact(col); else open(col); } });
      col.addEventListener("blur", function () { pressedOpen = null; });
      col.addEventListener("click", function (e) {
        var wasOpen = pressedOpen === null ? col.classList.contains("is-open") : pressedOpen;
        pressedOpen = null;
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (compact() && !wasOpen) { openCompact(col); return; }
        var href = col.getAttribute("href");
        if (anim) { enterRoom(col, href); return; }
        // Reduced motion / no GSAP: a short fade instead of the transition.
        document.body.classList.add("leaving");
        setTimeout(function () { PF.navigate(href); }, 200);
      });
    });

    if (!anim) return;
    reveal(phone.matches ? [row] : cols, row); // carousel cards keep their places; the whole stage rises
    // boot may run after "load" already fired (it waits for GSAP), so refresh now in that case.
    if (document.readyState === "complete") window.ScrollTrigger.refresh();
    else window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  };

  /* The pass hangs on an elastic lanyard. Grab the card and pull it anywhere: the strap stretches and bends,
     and on release the card springs back, swings and settles into a faint sway. The card's end is a spring
     pendulum; the strap between it and the top is a rope of points (Verlet) that sags and lags behind.
     Units are the hang's own px (the phone zooms the whole visual down; pointer moves are scaled back). */
  function wireLanyard(visual, flip) {
    if (!visual || !flip) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // stays still
    var drift = visual.querySelector(".hang-drift"), hang = visual.querySelector(".hang");
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "strap-rope");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="r-edge"/><path class="r-stitch"/><path class="r-body"/>';
    drift.insertBefore(svg, hang);
    var paths = svg.querySelectorAll("path");
    var oldStrap = hang.querySelector(".strap");
    if (oldStrap) oldStrap.remove();
    visual.classList.add("lanyard");

    var TOP = -320, REST = 72, L = REST - TOP, N = 16;       // strap from y = -320 down to the clip at y = 72
    var G = 2400, K = 420, L0 = L - G / K;                   // spring: the card's weight stretches it to L at rest
    var C = 0.9, CR = 26, MAXPULL = L * 1.3, VMAX = 2600;    // swing damping, bounce damping, how far it gives
    var tilt = (window.matchMedia && window.matchMedia("(max-width: 767px)").matches ? 4 : 9) * Math.PI / 180;                            // it drops in from the side and swings to rest
    var end = { x: Math.sin(tilt) * L, y: TOP + Math.cos(tilt) * L, vx: 0, vy: 0 };
    var rope = [], i;
    for (i = 0; i < N; i++) {
      var f = i / (N - 1), x = end.x * f, y = TOP + (end.y - TOP) * f;
      rope.push({ x: x, y: y, px: x, py: y });
    }
    var phi = -tilt, phiV = 0, time = 0, grab = null, raf = 0, last = 0, inView = true;

    function step(dt) {
      time += dt;
      var p0 = rope[0];
      if (!grab) {
        var dx = end.x - p0.x, dy = end.y - p0.y, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
        var ax = Math.sin(time * 2 * Math.PI / 6.2) * 16 - C * end.vx, ay = G - C * end.vy;  // a breath of wind
        if (d > L0) {
          var vr = end.vx * ux + end.vy * uy;
          ax -= (K * (d - L0) + CR * vr) * ux;
          ay -= (K * (d - L0) + CR * vr) * uy;
        }
        end.vx += ax * dt; end.vy += ay * dt;
        var sp = Math.sqrt(end.vx * end.vx + end.vy * end.vy);
        if (sp > VMAX) { end.vx *= VMAX / sp; end.vy *= VMAX / sp; }
        end.x += end.vx * dt; end.y += end.vy * dt;
      }
      // The strap: both ends held, the points in between fall, lag and keep their spacing (stretching evenly if pulled).
      var n = rope.length - 1, tip = rope[n];
      tip.x = end.x; tip.y = end.y;
      for (i = 1; i < n; i++) {
        var p = rope[i], vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + G * dt * dt;
      }
      var span = Math.sqrt((end.x - p0.x) * (end.x - p0.x) + (end.y - p0.y) * (end.y - p0.y));
      var seg = Math.max(L, span) / n;
      for (var k = 0; k < 12; k++) {
        for (i = 0; i < n; i++) {
          var a = rope[i], b = rope[i + 1], ex = b.x - a.x, ey = b.y - a.y, dd = Math.sqrt(ex * ex + ey * ey) || 0.001;
          var wa = i === 0 ? 0 : 1, wb = i + 1 === n ? 0 : 1, w = wa + wb;
          if (!w) continue;
          var c = (dd - seg) / dd;
          a.x += ex * c * wa / w; a.y += ey * c * wa / w;
          b.x -= ex * c * wb / w; b.y -= ey * c * wb / w;
        }
      }
      // The card turns to follow the last stretch of strap, with a little lag of its own.
      var q = rope[n - 3], target = -Math.atan2(end.x - q.x, end.y - q.y);
      phiV += (70 * (target - phi) - 9 * phiV) * dt;
      phi += phiV * dt;
    }

    function smooth(pts) {
      var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
      for (var j = 1; j < pts.length - 1; j++) {
        var mx = (pts[j].x + pts[j + 1].x) / 2, my = (pts[j].y + pts[j + 1].y) / 2;
        d += "Q" + pts[j].x.toFixed(1) + " " + pts[j].y.toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1);
      }
      var z = pts[pts.length - 1];
      return d + "L" + z.x.toFixed(1) + " " + z.y.toFixed(1);
    }

    function draw() {
      hang.style.transform = "translate(" + end.x.toFixed(2) + "px," + (end.y - REST).toFixed(2) + "px) rotate(" + phi.toFixed(4) + "rad)";
      var d = smooth(rope);
      for (var j = 0; j < paths.length; j++) paths[j].setAttribute("d", d);
    }

    function frame(now) {
      raf = 0;
      var dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      var steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      for (var s = 0; s < steps; s++) step(dt / steps);
      draw();
      wake();
    }
    function wake() {
      if (!raf && inView && !document.hidden) raf = requestAnimationFrame(frame);
      else if (!inView || document.hidden) last = 0;
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; wake(); }).observe(visual);
    }
    document.addEventListener("visibilitychange", wake);

    // Pointer in the hang's own px: the phone zooms the visual down and scrolling scales the drift layer.
    function local(e) {
      var r = drift.getBoundingClientRect(), s = r.width / (drift.offsetWidth || r.width) || 1;
      return { x: (e.clientX - (r.left + r.width / 2)) / s, y: (e.clientY - r.top) / s };
    }

    flip.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      var at = local(e);
      grab = null;
      flip.pulled = false;
      flip.pending = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch", ox: end.x - at.x, oy: end.y - at.y };
    });
    flip.addEventListener("pointermove", function (e) {
      var pend = flip.pending;
      if (!grab && pend && e.pointerId === pend.id) {
        var mx = e.clientX - pend.x, my = e.clientY - pend.y;
        if (Math.abs(mx) + Math.abs(my) < 6) return;
        if (pend.touch && Math.abs(mx) < Math.abs(my)) { flip.pending = null; return; } // a phone scrolling past
        grab = { id: pend.id, ox: pend.ox, oy: pend.oy, t: performance.now() };
        flip.pending = null;
        flip.classList.add("pulling");
        try { flip.setPointerCapture(e.pointerId); } catch (err) { /* not all pointers support capture */ }
      }
      if (!grab || e.pointerId !== grab.id) return;
      var at = local(e), tx = at.x + grab.ox, ty = at.y + grab.oy;
      var dx = tx - rope[0].x, dy = ty - rope[0].y, d = Math.sqrt(dx * dx + dy * dy);
      if (d > MAXPULL) { tx = rope[0].x + dx * MAXPULL / d; ty = rope[0].y + dy * MAXPULL / d; }  // the strap only gives so far
      var now = performance.now(), dt = Math.max(0.008, (now - grab.t) / 1000);
      end.vx = end.vx * 0.5 + (tx - end.x) / dt * 0.5;  // remember the throw
      end.vy = end.vy * 0.5 + (ty - end.y) / dt * 0.5;
      grab.t = now;
      end.x = tx; end.y = ty;
      wake();
    });
    function letGo(e) {
      flip.pending = null;
      if (!grab || e.pointerId !== grab.id) return;
      grab = null;
      flip.classList.remove("pulling");
      flip.pulled = true;
      setTimeout(function () { flip.pulled = false; }, 300); // no click follows if released off the card
    }
    flip.addEventListener("pointerup", letGo);
    flip.addEventListener("pointercancel", letGo);

    draw();
    wake();
    PF.lanyard = { state: function () { return { x: end.x, y: end.y, phi: phi, rest: { x: 0, y: REST } }; } };
  }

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
          '<p class="sec-label"><span>07</span> / My story</p>' +
          "<h2 class=\"display\">How I <span class=\"punch\">got here.</span></h2>" +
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

  /* ---------- Contact: the closing scene ---------- */
  /* The pass card leans toward the pointer. Mouse and trackpad only. */
  function tilt(card) {
    if (!(window.matchMedia && window.matchMedia("(pointer: fine)").matches)) return;
    var set = function (x, y) { card.style.setProperty("--rx", (-y * 10) + "deg"); card.style.setProperty("--ry", (x * 10) + "deg"); };
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
      set(clamp((e.clientX - r.left) / r.width * 2 - 1), clamp((e.clientY - r.top) / r.height * 2 - 1));
    });
    card.addEventListener("pointerleave", function () { set(0, 0); });
  }

  PF.initContact = function (data) {
    var host = document.getElementById("contact");
    if (!host) return;
    var lib = L(), p = data.person, links = p.links;
    var email = !links.email ? ""
      : lib.isPlaceholder(links.email)
      ? lib.ph(links.email.label, "contact-link", 'data-contact="email"')
      : '<a class="btn-ghost" data-contact="email" href="mailto:' + lib.esc(links.email) + '">' + lib.esc(links.email) + "</a>";
    var cv = lib.isPlaceholder(p.cv) ? "" : '<a class="btn-ghost" data-cv href="' + lib.esc(p.cv) + '" download>Download CV</a>';
    var out = ' target="_blank" rel="noopener"';
    var phrase = "<span>" + new Array(6).join("ANALYZING THE FUTURE • ") + "</span>";

    host.innerHTML =
      '<div class="marquee punch" aria-hidden="true"><div class="marquee-track">' + phrase + phrase + "</div></div>" +
      '<div class="closing"><canvas class="stars" aria-hidden="true"></canvas>' +
        '<div class="container closing-inner">' +
          '<p class="sec-label"><span>09</span> / Contact</p>' +
          '<h2 class="display">Let\'s build something <span class="punch">together</span>.</h2>' +
          '<p class="contact-lead">Finance, data, audit or AI work, internships, or just a question about something here: reach me on LinkedIn.</p>' +
          '<p class="tear-hint">Drag or click the stub to write a collab note</p>' +
          '<div class="ticket">' +
          '<div class="piece-card"><a class="pass-card" data-contact="pass" href="' + lib.esc(links.linkedin) + '"' + out + ' aria-label="Connect with ' + lib.esc(p.shortName) + ' on LinkedIn">' +
            '<img class="pass-logo" src="assets/img/logo.svg" alt="" width="40" height="40">' +
            '<span class="pass-meta">Collaboration pass · \'26</span>' +
            '<span class="pass-name punch">' + lib.esc(p.shortName) + "</span>" +
            '<span class="pass-meta">Accounting @ UNDIP</span>' +
            '<span class="pass-meta">' + lib.esc(p.location) + "</span>" +
          "</a></div>" +
          '<div class="piece-stub"><button class="pass-stub" type="button" aria-haspopup="dialog" aria-label="Tear off the stub and write a collaboration note">' +
            '<span class="pass-meta">Admit one</span><span class="stub-name punch">Collab</span><span class="pass-meta">Tear ⇢</span>' +
          "</button></div>" +
          "</div>" +
          '<div class="contact-links">' +
            '<button class="btn-ghost" type="button" data-collab aria-haspopup="dialog">Send a message <span aria-hidden="true">✎</span></button>' +
            '<a class="btn-gold" data-contact="linkedin" href="' + lib.esc(links.linkedin) + '"' + out + '>Connect on LinkedIn <span aria-hidden="true">↗</span></a>' +
            '<a class="btn-ghost" data-contact="instagram" href="' + lib.esc(links.instagram) + '"' + out + '>Instagram <span aria-hidden="true">↗</span></a>' +
            '<a class="btn-ghost" data-contact="github" href="' + lib.esc(links.github) + '"' + out + '>GitHub <span aria-hidden="true">↗</span></a>' +
            email + cv +
          "</div>" +
        "</div>" +
      "</div>";

    tilt(host.querySelector(".ticket"));
    if (animated()) reveal(host.querySelectorAll(".closing-inner > *"), host.querySelector(".closing"));
  };
})();
