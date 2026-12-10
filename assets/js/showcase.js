/* Home: newest certificates as large zig-zag cards, and the tools behind the work. */
(function () {
  var PF = (window.PF = window.PF || {});
  var SHOWN = 6; // certificates on the home page; the rooms hold the rest

  var animated = function () { return !!(PF.animEnabled && PF.animEnabled() && window.ScrollTrigger); };
  var plural = function (n, word) { return n + " " + word + (n === 1 ? "" : "s"); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  function reveal(targets) {
    if (!animated() || !targets.length) return;
    window.gsap.from(targets, {
      y: 48, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity",
      scrollTrigger: { trigger: targets[0], start: "top 90%", once: true }
    });
  }
  // The page grew or shrank: the scroll triggers below have to measure again.
  function remeasure() { if (animated()) window.ScrollTrigger.refresh(); }

  function pillsHTML(options) {
    var lib = PF.lib;
    return '<div class="pills" role="group" aria-label="Filter by room">' + options.map(function (o, i) {
      return '<button class="pill" type="button" data-room="' + lib.esc(o.id) + '" aria-pressed="' + (i === 0) + '">' +
        lib.esc(o.label) + " <small>" + o.count + "</small></button>";
    }).join("") + "</div>";
  }

  function wirePills(host, onPick) {
    var pills = Array.prototype.slice.call(host.querySelectorAll(".pill"));
    pills.forEach(function (b) {
      b.addEventListener("click", function () {
        pills.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        onPick(b.dataset.room);
      });
    });
  }

  // "All" first, then every room that has something to show.
  function options(data, countIn, total) {
    return [{ id: "all", label: "All", count: total }].concat(data.fields.map(function (f) {
      return { id: f.id, label: f.label, count: countIn(f) };
    }).filter(function (o) { return o.count > 0; }));
  }

  /* ---------- Certificates ---------- */
  function certHTML(x, i) {
    var lib = PF.lib, it = x.item;
    var year = (String(it.date).match(/\d{4}(?!.*\d{4})/) || [""])[0];
    return '<article class="cert-card" data-field="' + lib.esc(x.field.id) + '" data-date="' + lib.esc(it.date) + '" style="--room:' + lib.esc(x.field.doorColor) + '">' +
      (it.image ? '<div class="cert-media">' + PF.rooms.imageHTML(it.image, "cert-img") + "</div>" : "") +
      '<p class="cert-tag">' + pad(i + 1) + " · " + lib.esc(x.field.label) + (year ? " · " + year : "") + "</p>" +
      '<div class="cert-body">' +
        '<p class="cert-org">' + lib.textOrPh(it.org) + " · " + lib.textOrPh(it.date) + "</p>" +
        '<h3 class="punch">' + lib.textOrPh(it.title) + "</h3>" +
        '<p class="cert-desc">' + lib.textOrPh(it.desc) + "</p>" +
        (it.tags && it.tags.length ? '<p class="cert-tags">' + it.tags.map(lib.esc).join(" · ") + "</p>" : "") +
        '<div class="cert-actions"><button class="cert-open" type="button" aria-label="Details: ' + lib.esc(it.title) + '">Inspect <span aria-hidden="true">↗</span></button>' +
          PF.rooms.credHTML(it) + "</div>" +
      "</div>" +
    "</article>";
  }

  PF.initCerts = function (data) {
    var host = document.getElementById("certs");
    if (!host) return;
    var lib = PF.lib, all = lib.allCerts(data), shown = [];
    host.className = "home-section";
    host.innerHTML =
      '<div class="container">' +
        '<p class="sec-label"><span>05</span> / Certificates</p>' +
        '<h2 class="display">Proof of the <span class="punch">work</span></h2>' +
        pillsHTML(options(data, function (f) { return lib.fieldCounts(f).certs; }, all.length)) +
        '<div class="cert-grid"></div><p class="cert-more"></p>' +
      "</div>";
    var grid = host.querySelector(".cert-grid"), more = host.querySelector(".cert-more");

    function draw(room) {
      shown = all.filter(function (x) { return room === "all" || x.field.id === room; }).slice(0, SHOWN);
      grid.innerHTML = shown.map(certHTML).join("");
      more.innerHTML = data.fields.filter(function (f) { return lib.fieldCounts(f).certs && (room === "all" || f.id === room); })
        .map(function (f) {
          return '<a class="btn-ghost" href="' + lib.esc(f.page) + '">See all ' + lib.fieldCounts(f).certs + " in " + lib.esc(f.label) + ' <span aria-hidden="true">→</span></a>';
        }).join("");
    }

    // The whole card opens the detail; the Verify link keeps its own job.
    grid.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      var card = e.target.closest(".cert-card");
      if (!card) return;
      var i = Array.prototype.indexOf.call(grid.children, card);
      PF.rooms.openDetail(shown[i].item, card.querySelector(".cert-open"));
    });

    wirePills(host, function (room) {
      draw(room);
      if (animated()) window.gsap.from(grid.children, { y: 24, opacity: 0, duration: 0.45, stagger: 0.05, clearProps: "transform,opacity" });
      remeasure();
    });
    draw("all");
    reveal(grid.querySelectorAll(".cert-card"));
  };

  /* ---------- Tools ---------- */
  function iconHTML(tool) {
    var lib = PF.lib;
    return tool.icon
      ? '<img class="tool-icon" src="' + lib.esc(tool.icon) + '" alt="" width="34" height="34">'
      : '<span class="tool-icon tool-mark" style="--brand:' + lib.esc(tool.color || "#c9a54a") + '" aria-hidden="true">' + lib.esc(tool.mark || tool.name.slice(0, 2)) + "</span>";
  }

  function countText(uses) {
    return [["cert", "certificate"], ["role", "role"], ["project", "project"]].map(function (k) {
      var n = uses.filter(function (u) { return u.item.kind === k[0]; }).length;
      return n ? plural(n, k[1]) : "";
    }).filter(Boolean).join(" · ");
  }

  PF.initTools = function (data) {
    var host = document.getElementById("tools");
    if (!host) return;
    var lib = PF.lib, usage = lib.toolUsage(data);
    if (!usage.length) return;
    var half = usage.map(function (u) { return '<span class="belt-item">' + iconHTML(u.tool) + "<b>" + lib.esc(u.tool.name) + "</b></span>"; }).join("");
    var labelOf = function (id) { return lib.esc(lib.fieldById(data, id).label); };
    host.className = "home-section";
    host.innerHTML =
      // Decoration only: the cards below say the same to screen readers. Each half is at least a screen wide.
      '<div class="belt" aria-hidden="true"><div class="belt-track"><div>' + half + "</div><div>" + half + "</div></div></div>" +
      '<div class="container">' +
        '<p class="sec-label"><span>06</span> / Tools</p>' +
        '<h2 class="display">Tools I <span class="punch">work with</span></h2>' +
        pillsHTML(options(data, function (f) { return usage.filter(function (u) { return u.fields.indexOf(f.id) >= 0; }).length; }, usage.length)) +
        '<div class="tool-grid">' + usage.map(function (u) {
          return '<button class="tool-card" type="button" data-tool="' + lib.esc(u.tool.name) + '" data-fields="' + lib.esc(u.fields.join(" ")) + '" aria-haspopup="dialog" aria-label="' +
            lib.esc(u.tool.name + ": " + countText(u.uses).replace(/ · /g, ", ") + ". Used in " + u.fields.map(function (id) { return lib.fieldById(data, id).label; }).join(", ")) + '">' +
            '<span class="tool-top">' + iconHTML(u.tool) + '<span class="tool-inspect">Inspect <span aria-hidden="true">↗</span></span></span>' +
            '<span class="tool-rooms">' + u.fields.map(labelOf).join(" · ") + "</span>" +
            '<h3 class="punch">' + lib.esc(u.tool.name) + "</h3>" +
            '<span class="tool-count">' + countText(u.uses) + "</span>" +
          "</button>";
        }).join("") + "</div>" +
      "</div>";

    var cards = Array.prototype.slice.call(host.querySelectorAll(".tool-card"));
    cards.forEach(function (c, i) {
      c.addEventListener("click", function () { PF.rooms.openList(usage[i].tool.name, usage[i].uses, c); });
    });
    wirePills(host, function (room) {
      cards.forEach(function (c) { c.hidden = room !== "all" && c.dataset.fields.split(" ").indexOf(room) < 0; });
      remeasure();
    });
    reveal(cards);
  };
})();
