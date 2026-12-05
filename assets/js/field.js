/* PF.initFieldPage(data, fieldId) — the room behind a door. */
(function () {
  var PF = (window.PF = window.PF || {});

  function tagsHTML(tags) {
    if (!tags || !tags.length) return "";
    return '<ul class="chips small">' + tags.map(function (t) { return "<li>" + PF.lib.esc(t) + "</li>"; }).join("") + "</ul>";
  }

  function linkHTML(link, text) {
    var lib = PF.lib;
    if (!link) return "";
    if (lib.isPlaceholder(link)) return lib.ph(link.label, "ph-inline");
    return '<a class="btn-gold" href="' + lib.esc(link) + '" target="_blank" rel="noopener">' + text + ' <span aria-hidden="true">↗</span></a>';
  }

  var FIELD_CHARS = { finance: "$%01", data: "01{}", "audit-ai": "✓≡·", leadership: "··°" };

  /* A sparse, dim scatter of characters behind a field's hero band, tinted to its own door colour.
     Mirrors the home hero's glyph treatment (assets/js/home.js); one glint turns gold every second or so. */
  function fieldGlyphs(el, fieldId, anim) {
    if (!el) return;
    var chars = (FIELD_CHARS[fieldId] || "··°").split("");
    var cols = 14, rows = 5, cells = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (Math.random() > 0.3) continue;
        var span = document.createElement("span");
        span.textContent = chars[Math.floor(Math.random() * chars.length)];
        span.style.left = (c * (100 / cols) + Math.random() * 2) + "%";
        span.style.top = (r * (100 / rows) + Math.random() * 2) + "%";
        el.appendChild(span);
        cells.push(span);
      }
    }
    if (!anim || !cells.length) return;
    setInterval(function () {
      if (document.hidden) return;
      var pick = cells[Math.floor(Math.random() * cells.length)];
      pick.classList.add("lit");
      setTimeout(function () { pick.classList.remove("lit"); }, 1400);
    }, 700);
  }

  function monitorHTML(it) {
    var shows = it.image && !PF.lib.isPlaceholder(it.image.src);
    return '<div class="monitor" aria-hidden="' + (shows ? "false" : "true") + '">' +
      '<div class="monitor-screen">' + PF.rooms.imageHTML(it.image, "monitor-img") + "</div>" +
      '<span class="monitor-neck"></span><span class="monitor-base"></span>' +
    "</div>";
  }

  function projectCard(it) {
    var lib = PF.lib;
    return '<article class="project-card' + (it.lab ? " has-lab" : "") + '" data-kind="project" data-item>' +
      '<div class="project-info">' +
        '<p class="kind">Project</p>' +
        "<h3>" + lib.textOrPh(it.title) + "</h3>" +
        '<p class="meta">' + lib.textOrPh(it.org) + " · " + lib.textOrPh(it.date) + "</p>" +
        '<p class="desc">' + lib.textOrPh(it.desc) + "</p>" +
        (it.details ? '<div class="details">' + (lib.isPlaceholder(it.details) ? lib.ph(it.details.label) : "<p>" + lib.esc(it.details) + "</p>") + "</div>" : "") +
        tagsHTML(it.tags) +
        '<div class="project-actions">' + linkHTML(it.link, "View project") + "</div>" +
      "</div>" +
      (it.lab ? PF.rooms.sqlLab.html(it) : monitorHTML(it)) +
    "</article>";
  }

  function itemCard(it) {
    var lib = PF.lib;
    return '<article class="item-card" data-kind="' + lib.esc(it.kind) + '" data-item>' +
      (it.kind === "cert" ? PF.rooms.imageHTML(it.image, "item-img") : "") +
      '<p class="kind">' + (it.kind === "cert" ? "Certificate" : "Experience") + "</p>" +
      "<h3>" + lib.textOrPh(it.title) + "</h3>" +
      '<p class="meta">' + lib.textOrPh(it.org) + "</p>" +
      '<p class="date">' + lib.textOrPh(it.date) + "</p>" +
      '<p class="desc">' + lib.textOrPh(it.desc) + "</p>" +
      tagsHTML(it.tags) +
      PF.rooms.credHTML(it) +
    "</article>";
  }

  PF.initFieldPage = function (data, fieldId) {
    var lib = PF.lib;
    var host = document.getElementById("field");
    var f = lib.fieldById(data, fieldId);
    if (!host || !f) return;
    var idx = data.fields.indexOf(f), n = data.fields.length;
    var next = data.fields[(idx + 1) % n];
    var projects = f.items.filter(function (i) { return i.kind === "project"; });
    var certs = f.items.filter(function (i) { return i.kind === "cert"; });
    var roles = f.items.filter(function (i) { return i.kind === "role"; });
    var back = '<a class="back-to-doors" href="index.html#doors"><span aria-hidden="true">←</span> Back to the rooms</a>';
    var attractions = [];
    // One section of certificates or roles: the room's attraction for f.display[key] if there is one, else the grid.
    var section = function (key, title, items) {
      if (!items.length) return "";
      var kind = (f.display && f.display[key]) || "grid";
      var room = PF.rooms.has(kind);
      if (room && kind === "ticker") return ""; // the terminal draws the roles
      if (room) attractions.push({ key: key, kind: kind, items: items });
      return '<section class="container field-section"' + (room ? ' data-section="' + key + '"' : "") + "><h2>" + title + "</h2>" +
        (room ? PF.rooms.render(kind, f, items) : '<div class="item-grid">' + items.map(itemCard).join("") + "</div>") +
      "</section>";
    };

    host.innerHTML =
      '<section class="field-hero" style="--door:' + lib.esc(f.doorColor) + '">' +
        '<span class="field-glyphs" aria-hidden="true"></span>' +
        '<div class="container">' + back +
          '<p class="eyebrow">Room 0' + (idx + 1) + " / 0" + n + "</p>" +
          "<h1>" + lib.esc(f.label) + "</h1>" +
          '<p class="field-summary">' + lib.esc(f.summary) + "</p>" +
          '<ul class="chips">' + f.highlights.map(function (h) { return "<li>" + lib.esc(h) + "</li>"; }).join("") + "</ul>" +
        "</div>" +
      "</section>" +
      (projects.length ? '<section class="container field-section"><h2>Projects</h2>' + projects.map(projectCard).join("") + "</section>" : "") +
      section("certs", "Certificates", certs) +
      section("roles", "Experience", roles) +
      '<div class="container field-foot">' + back +
        '<a class="next-door" href="' + lib.esc(next.page) + '">Next room: ' + lib.esc(next.label) + ' <span aria-hidden="true">→</span></a>' +
      "</div>";

    PF.rooms.sqlLab.wire(host);
    attractions.forEach(function (a) {
      PF.rooms.wire(a.kind, host.querySelector('[data-section="' + a.key + '"]'), f, a.items);
    });

    document.title = f.label + " · Ahmad Hafidz Zein";

    fieldGlyphs(host.querySelector(".field-glyphs"), f.id, !!(PF.animEnabled && PF.animEnabled()));

    if (PF.animEnabled && PF.animEnabled()) {
      var gsap = window.gsap;
      gsap.from(host.querySelectorAll(".field-hero .container > *"), {
        y: 24, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity"
      });
      if (window.ScrollTrigger) {
        host.querySelectorAll(".project-card, .item-card").forEach(function (c) {
          gsap.from(c, { y: 30, opacity: 0, duration: 0.6, ease: "power2.out", clearProps: "transform,opacity",
            scrollTrigger: { trigger: c, start: "top 90%", once: true } });
        });
      }
    }
  };
})();
