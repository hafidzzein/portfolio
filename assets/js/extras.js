/* Small helpers on every page: a back-to-top ring that doubles as a reading-progress meter and Quick Jump (Ctrl/Cmd+K or "/"). */
(function () {
  var PF = (window.PF = window.PF || {});

  var reduced = function () { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); };
  var navHeight = function () { var n = document.getElementById("nav"); return n ? n.offsetHeight : 0; };

  function scrollTo(top) {
    if (PF.lenis) PF.lenis.scrollTo(top, { duration: 1.3 });
    else window.scrollTo({ top: top, behavior: reduced() ? "auto" : "smooth" });
  }

  /* ---------- Back-to-top ring ---------- */
  var RING = 125.66; // circumference of the r=20 ring
  function initScrollAids() {
    var top = document.createElement("button");
    top.type = "button";
    top.className = "totop";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML =
      '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="ring-track" cx="24" cy="24" r="20"/>' +
      '<circle class="ring-fill" cx="24" cy="24" r="20"/></svg>' +
      '<svg class="ring-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    document.body.appendChild(top);
    var fill = top.querySelector(".ring-fill");

    var queued = false, lastY = window.scrollY, goingUp = false;
    var phone = window.matchMedia ? window.matchMedia("(max-width: 767px)") : { matches: false };
    function update() {
      queued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.scrollY;
      var f = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      fill.style.strokeDashoffset = String(RING * (1 - f));
      if (y < lastY - 4) goingUp = true; else if (y > lastY + 4) goingUp = false;
      if (Math.abs(y - lastY) > 4) lastY = y;
      top.classList.toggle("show", y > window.innerHeight * 0.8 && (!phone.matches || goingUp));
    }
    function queue() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    top.addEventListener("click", function () { scrollTo(0); });
    update();
  }

  /* ---------- Quick Jump ---------- */
  var SECTIONS = [
    ["Home", "hero", "top start landing"], ["About", "about", "me"], ["Pick a room", "doors", "rooms what i do"],
    ["Certificates", "certs", "proof credentials courses"], ["Tools", "tools", "stack skills software"],
    ["My story", "story", "timeline experience history"], ["Gallery", "gallery", "photos events milestones bloomberg eecc"], ["Contact", "contact", "hire collaborate message reach"]
  ];

  function jumpItems(data) {
    var home = !!document.getElementById("hero"), out = [];
    SECTIONS.forEach(function (s) {
      out.push({ group: "Sections", label: s[0], keys: s[2], id: s[1], href: s[1] === "hero" ? "index.html" : "index.html#" + s[1], here: home });
    });
    data.fields.forEach(function (f) {
      out.push({ group: "Rooms", label: f.label, keys: "room " + f.id, href: f.page });
    });
    out.push({ group: "Actions", label: "Switch theme", keys: "dark light mode night day", run: function () {
      var sw = document.querySelector(".theme-switch");
      if (sw) sw.click();
    } });
    if (home && document.querySelector("[data-collab]")) {
      out.push({ group: "Actions", label: "Write a collab note", keys: "message contact collaboration", run: function () {
        var b = document.querySelector("[data-collab]");
        if (b) b.click();
      } });
    }
    var links = data.person.links || {};
    [["LinkedIn", links.linkedin], ["Instagram", links.instagram], ["GitHub", links.github]].forEach(function (l) {
      if (l[1]) out.push({ group: "Links", label: l[0], keys: "social profile", href: l[1], external: true });
    });
    return out;
  }

  function goToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    scrollTo(id === "hero" ? 0 : el.getBoundingClientRect().top + window.scrollY - navHeight());
    try { window.history.pushState(null, "", id === "hero" ? window.location.pathname : "#" + id); } catch (e) { /* file:// may refuse */ }
  }

  function initQuickJump(data) {
    var lib = PF.lib, all = jumpItems(data), list = [], active = 0, opener = null;
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
    var keyLabel = mac ? "⌘K" : "Ctrl K";

    var d = document.createElement("dialog");
    d.className = "jump";
    d.setAttribute("aria-label", "Quick jump");
    d.setAttribute("data-lenis-prevent", "");
    d.innerHTML =
      '<input class="jump-input" type="text" role="combobox" aria-expanded="true" aria-controls="jump-list" aria-autocomplete="list" ' +
        'aria-label="Search sections, rooms and actions" placeholder="Jump to…" autocomplete="off" spellcheck="false">' +
      '<ul class="jump-list" id="jump-list" role="listbox" aria-label="Results"></ul>' +
      '<p class="jump-hint" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></p>';
    document.body.appendChild(d);
    var input = d.querySelector(".jump-input"), ul = d.querySelector(".jump-list");

    function mark() {
      Array.prototype.forEach.call(ul.querySelectorAll('[role="option"]'), function (li, i) {
        var on = i === active;
        li.setAttribute("aria-selected", on ? "true" : "false");
        if (on) { input.setAttribute("aria-activedescendant", li.id); li.scrollIntoView({ block: "nearest" }); }
      });
    }

    function render() {
      list = lib.filterJump(all, input.value);
      active = 0;
      var html = "", last = "", query = input.value.trim();
      list.forEach(function (it, i) {
        if (!query && it.group !== last) { last = it.group; html += '<li class="jump-group" role="presentation">' + lib.esc(it.group) + "</li>"; }
        html += '<li class="jump-item" role="option" id="jump-o-' + i + '" data-i="' + i + '" aria-selected="false">' +
          '<span class="jump-label">' + lib.esc(it.label) + '</span><span class="jump-meta">' + (it.external ? "↗" : query ? lib.esc(it.group) : "") + "</span></li>";
      });
      if (!list.length) html = '<li class="jump-empty" role="presentation">Nothing matches “' + lib.esc(query) + "”</li>";
      ul.innerHTML = html;
      input.removeAttribute("aria-activedescendant");
      if (list.length) mark();
    }

    function choose(it) {
      d.close();
      setTimeout(function () { // after the dialog is gone, so scrolling and focus behave
        if (it.run) it.run();
        else if (it.external) window.open(it.href, "_blank", "noopener");
        else if (it.here && it.id) goToSection(it.id);
        else window.location.href = it.href;
      }, 0);
    }

    function open(from) {
      if (d.open) { d.close(); return; }
      if (document.querySelector("dialog[open]")) return; // another note or detail is already up
      opener = from || document.activeElement;
      input.value = "";
      render();
      d.showModal();
      if (PF.lenis) PF.lenis.stop();
      input.focus();
    }
    PF.openJump = open;

    d.addEventListener("close", function () {
      if (PF.lenis) PF.lenis.start();
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    });
    d.addEventListener("click", function (e) {
      if (e.target === d) { d.close(); return; } // the backdrop
      var li = e.target.closest && e.target.closest('[role="option"]');
      if (li) choose(list[Number(li.dataset.i)]);
    });
    ul.addEventListener("pointermove", function (e) {
      var li = e.target.closest && e.target.closest('[role="option"]');
      if (li && Number(li.dataset.i) !== active) { active = Number(li.dataset.i); mark(); }
    });
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (!list.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % list.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = (active + list.length - 1) % list.length; mark(); }
      else if (e.key === "Enter") { e.preventDefault(); choose(list[active]); }
    });

    var typing = function (t) { return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); };
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
      else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target) && !e.defaultPrevented) { e.preventDefault(); open(); }
    });

    // A visible way in: the hero's link row on the home page, the footer elsewhere.
    var host = document.querySelector(".hero-socials") || document.querySelector(".footer-links");
    if (host) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "jump-open";
      b.setAttribute("aria-haspopup", "dialog");
      b.innerHTML = 'Quick jump <kbd aria-hidden="true">' + keyLabel + "</kbd>";
      b.addEventListener("click", function () { open(b); });
      host.appendChild(b);
    }
  }

  PF.initExtras = function (data) {
    initScrollAids();
    initQuickJump(data);
  };
})();
