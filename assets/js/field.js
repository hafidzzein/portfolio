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

  /* ---------- Each room's own hero: a word for the eyebrow, a picture on the right, a strip along the bottom.
     All three are decoration (aria-hidden): the heading, summary and chips carry the content. The pictures
     move once as the page opens (CSS, only under html.anim); without animation they are drawn finished. */
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var ROOM_WORD = { finance: "Markets", data: "Queries", audit: "Workpapers", ai: "Models", leadership: "Minutes" };

  // How often each tag appears on the room's certificates, most used first.
  function tagCounts(items) {
    var counts = {};
    items.forEach(function (it) {
      if (it.kind !== "cert") return;
      (it.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    return Object.keys(counts).map(function (t) { return [t, counts[t]]; })
      .sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0]); });
  }

  function shortTitle(title) { return String(title).split(/[:(]/)[0].trim(); }

  function financeMotif() {
    // A rising run of candles: y is price from the top, so a smaller close is a higher one.
    var closes = [168, 140, 152, 116, 128, 96, 108, 78, 64, 80, 48, 32];
    var open = 186, candles = "", line = [];
    closes.forEach(function (close, i) {
      var x = 24 + i * 34, up = close < open, top = Math.min(open, close), h = Math.max(6, Math.abs(open - close));
      candles += '<g class="cdl ' + (up ? "up" : "down") + '" style="--i:' + i + '">' +
        '<line x1="' + x + '" y1="' + (top - 9) + '" x2="' + x + '" y2="' + (top + h + 9) + '"/>' +
        '<rect x="' + (x - 7) + '" y="' + top + '" width="14" height="' + h + '" rx="1.5"/></g>';
      line.push(x + "," + close);
      open = close;
    });
    return '<svg viewBox="0 0 420 210" preserveAspectRatio="xMidYMid meet">' +
      '<g class="mo-grid"><line x1="0" y1="52" x2="420" y2="52"/><line x1="0" y1="104" x2="420" y2="104"/><line x1="0" y1="156" x2="420" y2="156"/></g>' +
      candles + '<polyline class="mo-trend" pathLength="1" points="' + line.join(" ") + '"/></svg>';
  }

  function aiMotif() {
    var layers = [[40, [48, 104, 160]], [150, [28, 84, 140, 190]], [270, [28, 84, 140, 190]], [380, [76, 134]]];
    var lit = [1, 2, 1, 0]; // the node the signal passes through in each layer
    var edges = "", path = "", nodes = "";
    for (var l = 0; l < layers.length - 1; l++) {
      layers[l][1].forEach(function (y1, a) {
        layers[l + 1][1].forEach(function (y2, b) {
          var on = a === lit[l] && b === lit[l + 1];
          var seg = '<line x1="' + layers[l][0] + '" y1="' + y1 + '" x2="' + layers[l + 1][0] + '" y2="' + y2 + '"';
          if (on) path += seg + ' class="mo-signal" pathLength="1" style="--i:' + l + '"/>';
          else edges += seg + "/>";
        });
      });
    }
    layers.forEach(function (layer, l) {
      layer[1].forEach(function (y, a) {
        var on = a === lit[l];
        nodes += '<circle cx="' + layer[0] + '" cy="' + y + '" r="' + (on ? 8 : 5.5) + '"' + (on ? ' class="on" style="--i:' + l + '"' : "") + "/>";
      });
    });
    return '<svg viewBox="0 0 420 210" preserveAspectRatio="xMidYMid meet"><g class="mo-edges">' + edges + "</g>" +
      '<g class="mo-path">' + path + '</g><g class="mo-nodes">' + nodes + "</g></svg>";
  }

  function auditMotif(certs) {
    var lib = PF.lib;
    return '<div class="mo-sheet"><p class="mo-sheet-head">Lead schedule · ' + certs.length + " WP</p>" +
      certs.slice(0, 3).map(function (it, i) {
        return '<p class="mo-row"><span class="mo-ref">WP-' + String(i + 1).padStart(2, "0") + "</span>" +
          '<span class="mo-name">' + lib.esc(shortTitle(it.title)) + '</span><span class="mo-tick">✓</span></p>';
      }).join("") +
      '<span class="mo-stamp">Verified</span></div>';
  }

  function dataMotif(counts) {
    var top = counts.slice(0, 4), max = top.length ? top[0][1] : 1, lib = PF.lib;
    var label = function (t) { return t.length > 10 ? t.slice(0, 9) + "…" : t; };
    var w = 420 / Math.max(top.length, 1), bars = "";
    top.forEach(function (c, i) {
      var h = Math.round((c[1] / max) * 140), x = i * w + w * 0.2, bw = w * 0.6;
      bars += '<g class="bar" style="--i:' + i + '"><rect x="' + x.toFixed(1) + '" y="' + (170 - h) + '" width="' + bw.toFixed(1) + '" height="' + h + '"/>' +
        '<text class="val" x="' + (x + bw / 2).toFixed(1) + '" y="' + (162 - h) + '">' + c[1] + "</text>" +
        '<text class="lbl" x="' + (x + bw / 2).toFixed(1) + '" y="194">' + lib.esc(label(c[0])) + "</text></g>";
    });
    return '<svg viewBox="0 0 420 210" preserveAspectRatio="xMidYMid meet"><line class="mo-axis" x1="0" y1="170.5" x2="420" y2="170.5"/>' + bars + "</svg>";
  }

  function monthNo(ym) { var p = String(ym).split("-"); return Number(p[0]) * 12 + Number(p[1]) - 1; }

  function leadershipMotif(roles) {
    var lib = PF.lib;
    var list = roles.filter(function (r) { return r.start; }).sort(function (a, b) { return monthNo(a.start) - monthNo(b.start); });
    return '<div class="mo-agenda"><p class="mo-sheet-head">Agenda</p><ol>' +
      list.slice(0, 5).map(function (r) { return "<li>" + lib.esc(r.tab || shortTitle(r.title)) + "</li>"; }).join("") +
      "</ol></div>";
  }

  function stripHTML(f, certs, roles, counts) {
    var lib = PF.lib;
    if (f.id === "finance") {
      return certs.map(function (it, i) { return '<span class="st-item">' + lib.esc(it.code || "C" + (i + 1)) + " <b>▲</b> CERT</span>"; }).join("") +
        (roles.length ? '<span class="st-item">' + roles.length + " " + "TRAINING " + (roles.length === 1 ? "ROLE" : "ROLES") + "</span>" : "");
    }
    if (f.id === "ai") {
      return '<span class="st-item">&gt; ask("what can ' + lib.esc(window.PORTFOLIO.person.shortName) + ' build with AI?")<span class="st-cursor"></span></span>';
    }
    if (f.id === "audit") {
      return '<span class="st-item">Tickmarks</span><span class="st-item"><b>✓</b> vouched to source</span>' +
        '<span class="st-item"><b>∧</b> footed</span><span class="st-item">' + certs.length + " workpapers on file</span>";
    }
    if (f.id === "data") {
      return '<span class="st-item"><b>SELECT</b> tag, COUNT(*) <b>FROM</b> certificates <b>GROUP BY</b> tag;</span>' +
        '<span class="st-item">→ ' + counts.slice(0, 4).map(function (c) { return lib.esc(c[0]) + " " + c[1]; }).join(" · ") + "</span>";
    }
    if (f.id === "leadership") {
      var dated = roles.filter(function (r) { return r.start && r.end; });
      if (!dated.length) return "";
      var from = Math.min.apply(null, dated.map(function (r) { return monthNo(r.start); }));
      var to = Math.max.apply(null, dated.map(function (r) { return monthNo(r.end); }));
      var out = "";
      for (var y = Math.floor(from / 12); y <= Math.floor(to / 12); y++) {
        out += '<span class="st-item"><b>' + y + "</b> ";
        for (var m = 0; m < 12; m++) {
          var no = y * 12 + m, on = dated.some(function (r) { return no >= monthNo(r.start) && no <= monthNo(r.end); });
          out += '<span class="st-month' + (on ? " on" : "") + '">' + MONTHS[m] + "</span>";
        }
        out += "</span>";
      }
      return out;
    }
    return "";
  }

  function motifHTML(f, certs, roles, counts) {
    if (f.id === "finance") return financeMotif();
    if (f.id === "ai") return aiMotif();
    if (f.id === "audit") return auditMotif(certs);
    if (f.id === "data") return dataMotif(counts);
    if (f.id === "leadership") return leadershipMotif(roles);
    return "";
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

    var counts = tagCounts(f.items);
    var motif = motifHTML(f, certs, roles, counts), strip = stripHTML(f, certs, roles, counts);
    var word = ROOM_WORD[f.id];

    host.innerHTML =
      '<section class="field-hero" data-room="' + lib.esc(f.id) + '" style="--door:' + lib.esc(f.doorColor) + '">' +
        '<div class="container fh-grid">' +
          '<div class="fh-text">' + back +
            '<p class="eyebrow">Room 0' + (idx + 1) + " / 0" + n + (word ? " · " + word : "") + "</p>" +
            "<h1>" + lib.esc(f.label) + "</h1>" +
            '<p class="field-summary">' + lib.esc(f.summary) + "</p>" +
            '<ul class="chips">' + f.highlights.map(function (h) { return "<li>" + lib.esc(h) + "</li>"; }).join("") + "</ul>" +
          "</div>" +
          (motif ? '<div class="fh-motif" aria-hidden="true">' + motif + "</div>" : "") +
        "</div>" +
        (strip ? '<div class="fh-strip" aria-hidden="true"><div class="container">' + strip + "</div></div>" : "") +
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

    if (PF.animEnabled && PF.animEnabled()) {
      var gsap = window.gsap;
      gsap.from(host.querySelectorAll(".fh-text > *"), {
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
