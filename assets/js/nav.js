/* PF.initNav(data, activeId) — sticky navbar with live Semarang clock. */
(function () {
  var PF = (window.PF = window.PF || {});

  /* Home page only: the highlighted link follows the section being read. */
  function spy(nav) {
    var marks = { home: nav.querySelector('a[href="index.html"]'), story: nav.querySelector('a[href="index.html#story"]'), gallery: nav.querySelector('a[href="index.html#gallery"]'),
      contact: nav.querySelector('a[href="index.html#contact"]') };
    function update() {
      var line = window.innerHeight * 0.5, id = "home";
      ["story", "gallery", "contact"].forEach(function (s) {
        var el = document.getElementById(s);
        if (el && el.offsetHeight && el.getBoundingClientRect().top <= line) id = s;
      });
      Object.keys(marks).forEach(function (k) {
        if (k === id) marks[k].setAttribute("aria-current", "page");
        else marks[k].removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
  }

  /* A pill behind the links: it sits on the current page or section and slides to the link under the pointer. */
  function pill(nav) {
    var el = document.createElement("span");
    el.className = "nav-pill";
    el.setAttribute("aria-hidden", "true");
    nav.insertBefore(el, nav.firstChild);
    var links = Array.prototype.slice.call(nav.querySelectorAll("a")), hovered = null;
    function place() {
      var a = hovered || nav.querySelector('a[aria-current="page"]');
      links.forEach(function (l) { l.classList.toggle("lit", l === a); });
      if (!a || !a.offsetWidth) { el.style.opacity = "0"; return; }
      el.style.opacity = "1";
      el.style.width = a.offsetWidth + "px";
      el.style.transform = "translateX(" + a.offsetLeft + "px)";
    }
    links.forEach(function (a) {
      a.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") { hovered = a; place(); } });
      a.addEventListener("focus", function () { hovered = a; place(); });
      a.addEventListener("blur", function () { if (hovered === a) { hovered = null; place(); } });
    });
    nav.addEventListener("pointerleave", function () { hovered = null; place(); });
    // The scroll spy moves aria-current; the pill follows it.
    new MutationObserver(place).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    window.addEventListener("resize", place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    place();
    requestAnimationFrame(function () { el.classList.add("ready"); }); // no slide on page load
    return place;
  }

  PF.initNav = function (data, activeId) {
    var host = document.getElementById("nav");
    if (!host) return;
    var links = [{ id: "home", label: "Home", href: "index.html" }]
      .concat(data.fields.map(function (f) { return { id: f.id, label: f.label, href: f.page }; }))
      .concat([
        { id: "story", label: "My story", href: "index.html#story" },
        { id: "gallery", label: "Gallery", href: "index.html#gallery" },
        { id: "contact", label: "Contact", href: "index.html#contact" }
      ]);
    var current = activeId || "home";
    var linkedin = (data.person.links || {}).linkedin;

    host.innerHTML =
      '<div class="container nav-inner">' +
        '<a class="nav-logo" href="index.html"><img class="nav-mark" src="assets/img/logo.svg" alt="" width="22" height="22">' + PF.lib.esc(data.person.shortName) + "</a>" +
        '<nav class="nav-links" id="nav-links" aria-label="Main">' +
          links.map(function (l) {
            return '<a href="' + PF.lib.esc(l.href) + '"' + (l.id === current ? ' aria-current="page"' : "") + ">" +
              PF.lib.esc(l.label) + "</a>";
          }).join("") +
        "</nav>" +
        '<span class="nav-clock" aria-label="Local time in Semarang"></span>' +
        (linkedin ? '<a class="nav-cta" href="' + PF.lib.esc(linkedin) + '" target="_blank" rel="noopener">Say hi <span aria-hidden="true">↗</span></a>' : "") +
        '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>' +
      "</div>";

    var main = document.querySelector("main");
    if (main && !document.querySelector(".skip-link")) {
      if (!main.id) main.id = "main";
      main.setAttribute("tabindex", "-1");
      var skip = document.createElement("a");
      skip.className = "skip-link";
      skip.href = "#" + main.id;
      skip.textContent = "Skip to content";
      skip.addEventListener("click", function (e) {
        e.preventDefault();
        if (PF.lenis) PF.lenis.scrollTo(0, { immediate: true });
        main.focus();
      });
      document.body.insertBefore(skip, document.body.firstChild);
    }

    var clock = host.querySelector(".nav-clock");
    var tick = function () { clock.textContent = "Semarang · " + PF.lib.formatClock(new Date(), data.person.timeZone); };
    tick();
    setInterval(tick, 30000);

    var footer = document.querySelector(".site-footer");
    if (footer) {
      var links = data.person.links || {};
      var social = [["LinkedIn", links.linkedin], ["Instagram", links.instagram], ["GitHub", links.github]].filter(function (l) { return !!l[1]; }).map(function (l) {
        return '<a href="' + PF.lib.esc(l[1]) + '" target="_blank" rel="noopener">' + l[0] + ' <span aria-hidden="true">↗</span></a>';
      }).join("");
      footer.innerHTML = '<div class="container footer-inner"><span>© 2026 ' + PF.lib.esc(data.person.name) +
        '</span><span class="footer-links">' + social + "</span></div>";
    }

    var toggle = host.querySelector(".nav-toggle");
    var nav = host.querySelector(".nav-links");
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });

    pill(nav);
    if (!activeId && document.getElementById("story")) spy(nav);
  };
})();
