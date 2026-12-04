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
