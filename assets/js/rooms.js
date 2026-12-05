/* PF.rooms — the attractions behind the doors, and the detail dialog they share.
   An attraction is a pair PF.rooms.<kind> = { html(field, items) -> string, wire(root, field, items) },
   where <kind> is a value of field.display. field.js draws the grid for any kind without a pair. */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});
  var dialog = null, opener = null;

  function pair(kind) {
    var p = rooms[kind];
    return p && typeof p.html === "function" ? p : null;
  }

  rooms.has = function (kind) { return !!pair(kind); };

  rooms.render = function (kind, field, items) {
    var p = pair(kind);
    return p ? p.html(field, items) : "";
  };

  rooms.wire = function (kind, root, field, items) {
    var p = pair(kind);
    if (p && p.wire) p.wire(root, field, items);
  };

  rooms.imageHTML = function (img, cls) {
    var lib = PF.lib;
    if (!img) return "";
    return lib.isPlaceholder(img.src)
      ? lib.ph(img.src.label, cls)
      : '<img class="' + cls + '" src="' + lib.esc(img.src) + '" alt="' + lib.esc(img.alt) + '" loading="lazy">';
  };

  rooms.credHTML = function (it) {
    var lib = PF.lib;
    if (it.kind !== "cert" || !it.link) return "";
    return '<a class="cred-link" href="' + lib.esc(it.link) + '" target="_blank" rel="noopener" aria-label="Verify credential: ' +
      lib.esc(it.title) + '">Verify <span aria-hidden="true">↗</span></a>';
  };

  function detailHTML(it) {
    var lib = PF.lib;
    return '<div class="detail-body">' +
      '<button type="button" class="detail-close">Close <span aria-hidden="true">×</span></button>' +
      rooms.imageHTML(it.image, "item-img") +
      '<h3 id="room-detail-title">' + lib.textOrPh(it.title) + "</h3>" +
      '<p class="meta">' + lib.textOrPh(it.org) + "</p>" +
      '<p class="date">' + lib.textOrPh(it.date) + "</p>" +
      '<p class="desc">' + lib.textOrPh(it.desc) + "</p>" +
      rooms.credHTML(it) +
    "</div>";
  }

  // A click on the backdrop targets the dialog itself, so the pointer position tells the two apart.
  function isOutside(e) {
    if (e.target !== dialog) return false;
    var r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  function createDialog() {
    var pressedOutside = false; // a text selection dragged out of the dialog must not close it
    dialog = document.createElement("dialog");
    dialog.className = "room-detail";
    dialog.setAttribute("aria-labelledby", "room-detail-title");
    dialog.setAttribute("data-lenis-prevent", ""); // the wheel scrolls a tall dialog, not the page behind it
    dialog.addEventListener("pointerdown", function (e) { pressedOutside = isOutside(e); });
    dialog.addEventListener("click", function (e) {
      if (e.target.closest(".detail-close") || (pressedOutside && isOutside(e))) dialog.close();
    });
    // The close event is queued: skip it if the dialog has been opened again in the meantime.
    dialog.addEventListener("close", function () {
      if (!dialog.open && opener) opener.focus();
    });
    document.body.appendChild(dialog);
  }

  rooms.openDetail = function (item, from) {
    if (!dialog) createDialog();
    opener = from;
    dialog.innerHTML = detailHTML(item);
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(".detail-close").focus();
    return dialog;
  };

  /* The same dialog, listing several items (used by the tool cards on the home page). */
  rooms.openList = function (title, uses, from) {
    var lib = PF.lib;
    if (!dialog) createDialog();
    opener = from;
    dialog.innerHTML = '<div class="detail-body">' +
      '<button type="button" class="detail-close">Close <span aria-hidden="true">×</span></button>' +
      '<h3 id="room-detail-title">' + lib.esc(title) + "</h3>" +
      '<ul class="use-list">' + uses.map(function (u) {
        return '<li><a href="' + lib.esc(u.field.page) + '"><b>' + lib.textOrPh(u.item.title) + "</b>" +
          "<small>" + lib.esc(u.field.label) + " · " + lib.textOrPh(u.item.org) + " · " + lib.textOrPh(u.item.date) + "</small></a></li>";
      }).join("") + "</ul></div>";
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(".detail-close").focus();
    return dialog;
  };

  /* ---------- Data: SQL Lab ----------
     Not a section kind: field.js draws it inside a project card that has a `lab`. */
  var TYPE_MS = 5, TYPE_MAX = 1100; // per character, and the cap for a whole query
  var labCount = 0;

  function animated() { return !!(PF.animEnabled && PF.animEnabled()); }

  // One row per result. "-1..1" bars grow from a zero line in the middle, "0-100" bars from the left edge.
  function barsHTML(q) {
    var lib = PF.lib, signed = q.scale === "-1..1";
    return q.rows.map(function (r) {
      var v = Number(r[2]);
      var width = signed ? Math.abs(v) * 50 : v;
      var left = signed ? (v < 0 ? 50 - width : 50) : 0;
      var text = signed ? (v < 0 ? "−" : "+") + Math.abs(v).toFixed(2) : v.toFixed(2);
      return '<div class="sql-row">' +
        '<span class="lbl">' + lib.esc(r[0]) + " <small>" + lib.esc(r[1]) + "</small></span>" +
        '<span class="track" aria-hidden="true">' +
          '<span class="fill' + (v < 0 ? " neg" : "") + '" style="left:' + left + "%;width:" + width + '%"></span>' +
          (signed ? '<span class="zero"></span>' : "") +
        "</span>" +
        '<span class="val">' + lib.esc(text) + "</span>" +
      "</div>";
    }).join("");
  }

  function wireLab(el) {
    var questions = JSON.parse(el.getAttribute("data-lab"));
    var tabs = Array.prototype.slice.call(el.querySelectorAll("[role=tab]"));
    var find = function (selector) { return el.querySelector(selector); };
    var panel = find("[role=tabpanel]"), code = find(".sql-code");
    var frame = 0;

    // Types the query, then lets the bars and the takeaway in. Without animation the final state just stays.
    function play(sql) {
      cancelAnimationFrame(frame); // only the last chosen query may keep typing
      code.style.minHeight = "";
      code.textContent = sql;
      if (!animated()) return;
      code.style.minHeight = code.offsetHeight + "px"; // the box keeps its final height while it fills
      el.classList.add("is-running");
      code.textContent = "";
      var duration = Math.min(TYPE_MAX, sql.length * TYPE_MS), start = null;
      frame = requestAnimationFrame(function type(now) {
        if (start === null) start = now;
        var done = Math.min(1, (now - start) / duration);
        code.textContent = sql.slice(0, Math.ceil(done * sql.length));
        if (done < 1) { frame = requestAnimationFrame(type); return; }
        code.style.minHeight = "";
        el.classList.remove("is-running");
      });
    }

    function select(i) {
      var q = questions[i], height = el.offsetHeight;
      tabs.forEach(function (t, j) {
        t.setAttribute("aria-selected", String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", tabs[i].id);
      find(".sql-title").textContent = q.title;
      find(".sql-note").textContent = q.note;
      find(".sql-bars").innerHTML = barsHTML(q);
      find(".sql-takeaway").textContent = q.takeaway;
      play(q.sql);
      // A taller or shorter lab moves everything under it, so the scroll triggers have to be measured again.
      if (animated() && window.ScrollTrigger && el.offsetHeight !== height) window.ScrollTrigger.refresh();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i); });
      tab.addEventListener("keydown", function (e) {
        var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step || e.altKey || e.ctrlKey || e.metaKey) return; // Alt+Left stays "back"
        e.preventDefault();
        var j = (i + step + tabs.length) % tabs.length;
        tabs[j].focus();
        select(j);
      });
    });

    play(questions[0].sql);
  }

  rooms.sqlLab = {
    // Draws the first question in its final state; wire adds the tabs and the typing.
    html: function (project) {
      var lib = PF.lib, id = "sql-lab-" + (++labCount), q = project.lab[0];
      return '<div class="sql-lab" data-lab="' + lib.esc(JSON.stringify(project.lab)) + '">' +
        '<div class="sql-tabs" role="tablist" aria-label="Questions">' +
          project.lab.map(function (item, i) {
            return '<button type="button" role="tab" id="' + id + "-tab-" + i + '" aria-controls="' + id + '-panel"' +
              ' aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + lib.esc(item.question) + "</button>";
          }).join("") +
        "</div>" +
        '<div class="sql-panel" role="tabpanel" id="' + id + '-panel" aria-labelledby="' + id + '-tab-0" tabindex="0">' +
          '<pre class="sql-code">' + lib.esc(q.sql) + "</pre>" +
          '<div class="sql-result">' +
            '<h4 class="sql-title">' + lib.esc(q.title) + "</h4>" +
            '<p class="sql-note">' + lib.esc(q.note) + "</p>" +
            '<div class="sql-bars">' + barsHTML(q) + "</div>" +
            '<p class="sql-takeaway">' + lib.esc(q.takeaway) + "</p>" +
          "</div>" +
        "</div>" +
      "</div>";
    },
    wire: function (root) {
      root.querySelectorAll(".sql-lab").forEach(wireLab);
    }
  };
})();

/* Finance · terminal board. "terminal" draws the certificates and, when the roles display as "ticker",
   the roles too. "ticker" renders nothing on its own: it is registered so the Experience grid goes away. */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});
  var TICKER_SPEED = 60; // px per second

  function clockText() {
    var data = window.PORTFOLIO;
    return "SEMARANG " + PF.lib.formatClock(new Date(), data && data.person.timeZone) + " WIB";
  }

  function codeOf(it, i) { return it.code || "C" + (i + 1); }

  function keyHTML(it, i) {
    var lib = PF.lib, code = codeOf(it, i);
    return '<button type="button" class="term-key" data-item aria-pressed="' + (i === 0) + '" aria-label="' +
      lib.esc(code + " " + it.date + ": " + it.title) + '">' +
      '<span class="term-code">' + lib.esc(code) + '</span> <span class="term-date">' + lib.textOrPh(it.date) + "</span></button>";
  }

  function credentialHTML(it, i) {
    var lib = PF.lib;
    var row = function (name, value, cls) {
      return "<dt>" + name + "</dt><dd" + (cls ? ' class="' + cls + '"' : "") + ">" + value + "</dd>";
    };
    return '<div class="term-info">' +
        '<p class="term-big">' + lib.esc(codeOf(it, i)) + " &lt;GO&gt;</p>" +
        '<dl class="term-rows">' +
          row("NAME", lib.textOrPh(it.title)) +
          row("ISSUER", lib.textOrPh(it.org)) +
          row("ISSUED", lib.textOrPh(it.date)) +
          row("SCOPE", lib.textOrPh(it.desc)) +
          row("STATUS", "CERTIFIED", "term-ok") +
        "</dl>" +
        rooms.credHTML(it) +
      "</div>" +
      rooms.imageHTML(it.image, "item-img");
  }

  function roleHeadHTML(r) {
    var lib = PF.lib;
    return lib.textOrPh(r.date) + " · " + lib.textOrPh(r.title) + " · " + lib.textOrPh(r.org);
  }

  // The running tape is decoration (aria-hidden); the hidden list gives screen readers the same roles.
  function rolesHTML(roles) {
    var lib = PF.lib;
    if (!roles.length) return "";
    return '<div class="term-ticker" aria-hidden="true"><div class="term-track">' +
      roles.map(function (r) {
        return '<span class="tick-item"><span class="tick-head">' + roleHeadHTML(r) + "</span> " +
          '<span class="tick-topic">▸ ' + lib.textOrPh(r.desc) + "</span></span>";
      }).join("") +
      "</div></div>" +
      '<ul class="term-log visually-hidden" aria-label="Experience">' +
        roles.map(function (r) { return "<li data-item>" + roleHeadHTML(r) + ". " + lib.textOrPh(r.desc) + "</li>"; }).join("") +
      "</ul>";
  }

  function wireKeys(term, certs) {
    var keys = Array.prototype.slice.call(term.querySelectorAll(".term-key"));
    var detail = term.querySelector(".term-detail");

    function press(i) {
      if (keys[i].getAttribute("aria-pressed") === "true") return;
      keys.forEach(function (k, j) { k.setAttribute("aria-pressed", String(j === i)); });
      detail.innerHTML = credentialHTML(certs[i], i);
    }

    keys.forEach(function (key, i) {
      key.addEventListener("click", function () { press(i); });
      key.addEventListener("keydown", function (e) {
        if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        var j = e.key === "ArrowDown" ? PF.lib.nextIndex(i, keys.length) : (i + keys.length - 1) % keys.length;
        keys[j].focus();
        press(j);
      });
    });
  }

  // Without animation the tape stays as rendered: every role on screen, wrapped.
  function runTicker(ticker) {
    if (!ticker || !(PF.animEnabled && PF.animEnabled())) return;
    var track = ticker.querySelector(".term-track");
    track.innerHTML += track.innerHTML; // a second copy, so the loop has no gap
    ticker.classList.add("is-running");
    track.style.animationDuration = track.scrollWidth / 2 / TICKER_SPEED + "s";
  }

  rooms.terminal = {
    html: function (field, certs) {
      var lib = PF.lib, data = window.PORTFOLIO;
      var owner = data ? data.person.shortName + " · " : "";
      var roles = field.display && field.display.roles === "ticker"
        ? field.items.filter(function (i) { return i.kind === "role"; }) : [];
      return '<div class="terminal" style="--door:' + lib.esc(field.doorColor) + '">' +
        '<div class="term-bar"><span>' + lib.esc((owner + field.label).toUpperCase()) + "</span> " +
          '<span class="term-clock">' + lib.esc(clockText()) + "</span></div>" +
        '<p class="term-cmd">&gt; CREDENTIALS <span class="term-go">GO</span></p>' +
        '<div class="term-body">' +
          '<div class="term-keys" role="group" aria-label="Certificates">' + certs.map(keyHTML).join("") + "</div>" +
          '<div class="term-detail">' + credentialHTML(certs[0], 0) + "</div>" +
        "</div>" +
        rolesHTML(roles) +
      "</div>";
    },
    wire: function (root, field, certs) {
      var term = root.querySelector(".terminal");
      var clock = term.querySelector(".term-clock");
      setInterval(function () { clock.textContent = clockText(); }, 30000);
      wireKeys(term, certs);
      runTicker(term.querySelector(".term-ticker"));
    }
  };

  rooms.ticker = { html: function () { return ""; } };
})();

/* PF.rooms.workpapers — Audit & AI: every certificate is a numbered workpaper, stamped as it scrolls into
   view. Without animation the papers are drawn already stamped and the counter starts full. */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});

  function animated() { return !!(PF.animEnabled && PF.animEnabled()); }

  function paperHTML(it, i, stamped) {
    var lib = PF.lib;
    return '<button type="button" class="paper' + (stamped ? " stamped" : "") + '" data-item>' +
      '<span class="ref">WP-' + String(i + 1).padStart(2, "0") + "</span>" +
      '<span class="wp-title">' + lib.textOrPh(it.title) + "</span>" +
      '<span class="wp-meta">' + lib.textOrPh(it.org) + " · " + lib.textOrPh(it.date) + "</span>" +
      '<span class="tick" aria-hidden="true">✓</span>' +
      (it.link ? '<span class="stamp">VERIFIED</span>' : '<span class="stamp on-file">ON FILE</span>') +
    "</button>";
  }

  // The stamp drops onto the sheet, and the sheet gives a little as it lands.
  function thud(paper) {
    var gsap = window.gsap;
    gsap.fromTo(paper.querySelector(".stamp"), { scale: 2.4, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.3, ease: "power4.in", clearProps: "transform,opacity" });
    gsap.fromTo(paper, { y: 0 },
      { y: 4, duration: 0.07, delay: 0.3, ease: "power1.out", yoyo: true, repeat: 1, clearProps: "transform" });
  }

  rooms.workpapers = {
    html: function (field, items) {
      var lib = PF.lib, stamped = !animated();
      return '<div class="workpapers" style="--door:' + lib.esc(field.doorColor) + '">' +
        '<p class="ledger-top"><span>Workpapers · ' + lib.esc(field.label) + "</span>" +
          '<span>Vouched <b class="vouched-count">' + (stamped ? items.length : 0) + "</b> / " + items.length + "</span></p>" +
        '<div class="paper-grid">' + items.map(function (it, i) { return paperHTML(it, i, stamped); }).join("") + "</div>" +
      "</div>";
    },

    wire: function (root, field, items) {
      var papers = root.querySelectorAll(".paper");
      var count = root.querySelector(".vouched-count");
      papers.forEach(function (paper, i) {
        paper.addEventListener("click", function () { rooms.openDetail(items[i], paper); });
        if (!animated()) return;
        // A jump past several papers (End key, anchor) still enters each of their triggers.
        window.ScrollTrigger.create({
          trigger: paper, start: "top 90%", once: true,
          onEnter: function () {
            paper.classList.add("stamped");
            count.textContent = root.querySelectorAll(".paper.stamped").length;
            thud(paper);
          }
        });
      });
    }
  };
})();

/* ---------- Leadership room: the roles as a Gantt chart (kind "gantt") ---------- */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SCRUB_STEP = 20; // px: with less scroll than this per step from one month to the next, nothing is scrubbed

  // "2025-02" -> months counted from year 0, so a span can run across a new year.
  function monthNo(ym) {
    var p = ym.split("-");
    return Number(p[0]) * 12 + Number(p[1]) - 1;
  }

  function monthName(no) { return MONTHS[no % 12]; }

  // From the earliest start to the latest end of the roles.
  function span(items) {
    var first = Math.min.apply(null, items.map(function (it) { return monthNo(it.start); }));
    var last = Math.max.apply(null, items.map(function (it) { return monthNo(it.end); }));
    return { first: first, count: last - first + 1 };
  }

  function html(field, items) {
    var lib = PF.lib, s = span(items), months = "";
    for (var m = 0; m < s.count; m++) months += "<span>" + monthName(s.first + m) + "</span>";
    var rows = items.map(function (it, i) {
      var from = monthNo(it.start) - s.first, to = monthNo(it.end) - s.first;
      return '<li class="g-row">' +
        '<div class="g-label"><span class="g-title">' + lib.textOrPh(it.title) + '</span><span class="g-org">' + lib.textOrPh(it.org) + "</span></div>" +
        '<div class="g-track"><button type="button" class="g-bar" data-item="' + i + '" aria-pressed="false" aria-label="' +
          lib.esc(it.title + ", " + it.date) + '" style="grid-column:' + (from + 1) + " / " + (to + 2) + '"></button></div>' +
      "</li>";
    }).join("");
    var end = s.count - 1;
    return '<div class="gantt" style="--door:' + lib.esc(field.doorColor) + ";--months:" + s.count + '">' +
      '<div class="g-chart">' +
        '<div class="g-months" aria-hidden="true">' + months + "</div>" +
        '<ul class="g-rows">' + rows + "</ul>" +
        '<span class="g-playhead" aria-hidden="true"></span>' +
      "</div>" +
      '<div class="g-controls">' +
        '<input type="range" class="gantt-scrub" min="0" max="' + end + '" step="1" value="' + end + '" aria-label="Month">' +
        '<p class="gantt-read" aria-live="polite"></p>' +
      "</div>" +
      '<div class="gantt-detail" aria-live="polite"></div>' +
    "</div>";
  }

  function detailHTML(it) {
    var lib = PF.lib;
    return "<h3>" + lib.textOrPh(it.title) + "</h3>" +
      '<p class="meta">' + lib.textOrPh(it.org) + "</p>" +
      '<p class="date">' + lib.textOrPh(it.date) + "</p>" +
      '<p class="desc">' + lib.textOrPh(it.desc) + "</p>";
  }

  function wire(root, field, items) {
    var s = span(items);
    var gantt = root.querySelector(".gantt");
    var scrub = gantt.querySelector(".gantt-scrub");
    var read = gantt.querySelector(".gantt-read");
    var detail = gantt.querySelector(".gantt-detail");
    var bars = Array.prototype.slice.call(gantt.querySelectorAll(".g-bar"));

    // m is counted from the first column of the chart.
    function show(m) {
      var no = s.first + m, active = 0;
      items.forEach(function (it, i) {
        var on = monthNo(it.start) <= no && no <= monthNo(it.end);
        bars[i].classList.toggle("on", on);
        if (on) active++;
      });
      var month = monthName(no) + " " + Math.floor(no / 12);
      var text = month + " · " + active + (active === 1 ? " role" : " roles at once");
      scrub.value = m;
      scrub.setAttribute("aria-valuetext", month);
      gantt.style.setProperty("--at", m);
      if (read.textContent !== text) read.textContent = text; // rewriting the same text would announce it again
    }

    scrub.addEventListener("input", function () { show(Number(scrub.value)); });
    gantt.addEventListener("click", function (e) {
      var bar = e.target.closest(".g-bar");
      if (!bar) return;
      bars.forEach(function (b) { b.setAttribute("aria-pressed", b === bar ? "true" : "false"); });
      detail.innerHTML = detailHTML(items[bars.indexOf(bar)]);
    });
    var last = s.count - 1;
    show(last);

    if (!(PF.animEnabled && PF.animEnabled() && window.ScrollTrigger)) return;
    window.gsap.matchMedia().add("(min-width: 768px)", function () {
      var asked = null; // the month the scroll position last asked for; null while there is no scrub

      // The month always comes from where the page is, so a fresh load and a scroll to the same place agree.
      function follow(st, scrolled) {
        var distance = st.end - st.start; // clamped below, so this is scroll the page can really travel
        if (distance < Math.max(last, 1) * SCRUB_STEP) { // too short to scrub: the last month and the slider
          if (asked !== null) show(last);
          asked = null;
          return;
        }
        var m = Math.max(0, Math.min(last, Math.floor((st.scroll() - st.start) / distance * s.count)));
        if (scrolled || m !== asked) show(m); // a mere re-measure leaves a month picked on the slider alone
        asked = m;
      }

      follow(window.ScrollTrigger.create({
        trigger: gantt.querySelector(".g-chart"),
        // clamp(): on a short page the whole span still fits into the scroll distance that exists
        start: "clamp(top 75%)", end: "clamp(bottom 40%)",
        onRefresh: function (self) { follow(self, false); },
        onUpdate: function (self) { follow(self, true); }
      }), false);
      return function () { if (asked !== null) show(last); }; // narrower than 768px: no scrub, last month
    });
  }

  rooms.gantt = { html: html, wire: wire };
})();
