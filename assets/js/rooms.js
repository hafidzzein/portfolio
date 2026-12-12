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

/* PF.rooms.chat — AI: every certificate is one turn of a conversation. The question names the course and
   the reply, typed out as it scrolls into view, says what it covered. Without animation every reply is
   simply there. A reply opens the shared detail dialog, where the Verify link is. */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});
  var TYPE_MS = 14, TYPE_MAX = 900, THINK_MS = 380;

  function animated() { return !!(PF.animEnabled && PF.animEnabled()); }

  function turnHTML(it, pending) {
    var lib = PF.lib;
    return '<li class="chat-turn">' +
      '<p class="chat-ask"><span class="chat-who">You</span>What did <i>' + lib.textOrPh(it.title) + "</i> cover?</p>" +
      '<button type="button" class="chat-reply' + (pending ? " is-pending" : "") + '" data-item aria-label="' +
        lib.esc(it.title + ": " + it.desc + ". Open certificate") + '">' +
        '<span class="chat-who">Zein · ' + lib.textOrPh(it.org) + " · " + lib.textOrPh(it.date) + "</span>" +
        '<span class="chat-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="chat-text">' + lib.textOrPh(it.desc) + "</span>" +
        (it.tags && it.tags.length ? '<span class="chat-tags">' + it.tags.map(function (t) {
          return "<span>" + lib.esc(t) + "</span>";
        }).join("") + "</span>" : "") +
        '<span class="chat-open">' + (it.link ? "Open and verify" : "Open") + ' <span aria-hidden="true">→</span></span>' +
      "</button>" +
    "</li>";
  }

  // The bubble keeps its final height, then the text types into it, so nothing under it moves.
  function answer(reply) {
    var text = reply.querySelector(".chat-text"), full = text.textContent;
    reply.style.minHeight = reply.offsetHeight + "px";
    setTimeout(function () {
      reply.classList.remove("is-pending");
      text.textContent = "";
      var duration = Math.min(TYPE_MAX, full.length * TYPE_MS), start = null;
      requestAnimationFrame(function type(now) {
        if (start === null) start = now;
        var done = Math.min(1, (now - start) / duration);
        text.textContent = full.slice(0, Math.ceil(done * full.length));
        if (done < 1) { requestAnimationFrame(type); return; }
        reply.style.minHeight = "";
      });
    }, THINK_MS);
  }

  rooms.chat = {
    html: function (field, items) {
      var lib = PF.lib, pending = animated();
      return '<div class="chat" style="--door:' + lib.esc(field.doorColor) + '">' +
        '<p class="chat-top"><span>Session · ' + lib.esc(field.label) + "</span>" +
          "<span>" + items.length + " " + (items.length === 1 ? "reply" : "replies") + "</span></p>" +
        '<ol class="chat-log">' + items.map(function (it) { return turnHTML(it, pending); }).join("") + "</ol>" +
      "</div>";
    },

    wire: function (root, field, items) {
      root.querySelectorAll(".chat-reply").forEach(function (reply, i) {
        reply.addEventListener("click", function () { rooms.openDetail(items[i], reply); });
        if (!animated() || !window.ScrollTrigger) { reply.classList.remove("is-pending"); return; }
        window.ScrollTrigger.create({
          trigger: reply, start: "top 88%", once: true,
          onEnter: function () { answer(reply); }
        });
      });
    }
  };
})();

/* PF.rooms.workpapers — Audit: every certificate is a numbered workpaper, stamped as it scrolls into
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

/* ---------- Leadership room: the roles as a secretary's folders (kind "folders") ---------- */
(function () {
  var PF = (window.PF = window.PF || {});
  var rooms = (PF.rooms = PF.rooms || {});
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // "2025-02" -> months counted from year 0, so a span can run across a new year.
  function monthNo(ym) {
    var p = ym.split("-");
    return Number(p[0]) * 12 + Number(p[1]) - 1;
  }

  function monthName(no) { return MONTHS[no % 12]; }
  function yearOf(no) { return Math.floor(no / 12); }

  // The short period on a tab: "Feb – Nov 2025", "Apr 2025" or "Nov 2025 – Jan 2026".
  function period(from, to) {
    var end = monthName(to) + " " + yearOf(to);
    if (from === to) return end;
    return monthName(from) + (yearOf(from) === yearOf(to) ? "" : " " + yearOf(from)) + " – " + end;
  }

  // Twelve months for every year the role touches, with its own months filled in.
  function calendarHTML(from, to) {
    var out = "";
    for (var y = yearOf(from); y <= yearOf(to); y++) {
      out += '<div class="fo-cal-row"><span class="fo-year">' + y + "</span>";
      for (var m = 0; m < 12; m++) {
        var no = y * 12 + m;
        out += '<span class="fo-month' + (no >= from && no <= to ? " on" : "") + '">' + MONTHS[m] + "</span>";
      }
      out += "</div>";
    }
    return '<div class="fo-cal" aria-hidden="true">' + out + "</div>"; // the date line says the same in words
  }

  function tabHTML(it, i) {
    var lib = PF.lib;
    return '<button type="button" role="tab" class="fo-tab" id="fo-tab-' + i + '" aria-controls="fo-sheet-' + i + '"' +
      ' aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-item>' +
      '<span class="fo-name">' + lib.textOrPh(it.tab || it.title) + "</span> " +
      '<span class="fo-date">' + lib.esc(period(monthNo(it.start), monthNo(it.end))) + "</span></button>";
  }

  function sheetHTML(it, i) {
    var lib = PF.lib, from = monthNo(it.start), to = monthNo(it.end), n = to - from + 1;
    return '<div class="fo-sheet' + (i === 0 ? " is-open" : "") + '" role="tabpanel" id="fo-sheet-' + i + '"' +
      ' aria-labelledby="fo-tab-' + i + '" tabindex="0">' +
      '<p class="fo-head">Minutes · ' + lib.textOrPh(it.org) + "</p>" +
      '<div class="fo-body">' +
        '<div class="fo-text"><h3>' + lib.textOrPh(it.title) + "</h3>" +
          '<p class="date">' + lib.textOrPh(it.date) + "</p>" +
          '<p class="desc">' + lib.textOrPh(it.desc) + "</p></div>" +
        '<p class="fo-stamp"><b>' + n + "</b> " + (n === 1 ? "month" : "months") + "</p>" +
        rooms.imageHTML(it.image, "fo-photo") +
      "</div>" +
      calendarHTML(from, to) +
    "</div>";
  }

  function html(field, items) {
    var lib = PF.lib;
    var list = items.slice().sort(function (a, b) { return monthNo(a.start) - monthNo(b.start); });
    return '<div class="folders" style="--door:' + lib.esc(field.doorColor) + '">' +
      '<div class="fo-tabs" role="tablist" aria-label="Roles">' + list.map(tabHTML).join("") + "</div>" +
      '<div class="fo-sheets">' + list.map(sheetHTML).join("") + "</div>" +
    "</div>";
  }

  function wire(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".fo-tab"));
    var sheets = root.querySelectorAll(".fo-sheet");

    function open(i) {
      tabs.forEach(function (tab, j) {
        tab.setAttribute("aria-selected", String(j === i));
        tab.tabIndex = j === i ? 0 : -1;
        sheets[j].classList.toggle("is-open", j === i);
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { open(i); });
      tab.addEventListener("keydown", function (e) {
        var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step || e.altKey || e.ctrlKey || e.metaKey) return; // Alt+Left stays "back"
        e.preventDefault();
        var j = (i + step + tabs.length) % tabs.length;
        tabs[j].focus();
        open(j);
      });
    });
  }

  rooms.folders = { html: html, wire: wire };
})();
