/* PF.initNav(data, activeId) — sticky navbar with live Semarang clock. */
(function () {
  var PF = (window.PF = window.PF || {});

  PF.initNav = function (data, activeId) {
    var host = document.getElementById("nav");
    if (!host) return;
    var links = [{ id: "home", label: "Home", href: "index.html" }]
      .concat(data.fields.map(function (f) { return { id: f.id, label: f.label, href: f.page }; }))
      .concat([
        { id: "story", label: "My story", href: "index.html#story" },
        { id: "contact", label: "Contact", href: "index.html#contact" }
      ]);
    var current = activeId || "home";

    host.innerHTML =
      '<div class="container nav-inner">' +
        '<a class="nav-logo" href="index.html">' + PF.lib.esc(data.person.shortName) + "</a>" +
        '<nav class="nav-links" id="nav-links" aria-label="Main">' +
          links.map(function (l) {
            return '<a href="' + PF.lib.esc(l.href) + '"' + (l.id === current ? ' aria-current="page"' : "") + ">" +
              PF.lib.esc(l.label) + "</a>";
          }).join("") +
        "</nav>" +
        '<span class="nav-clock" aria-label="Local time in Semarang"></span>' +
        '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>' +
      "</div>";

    var clock = host.querySelector(".nav-clock");
    var tick = function () { clock.textContent = "Semarang · " + PF.lib.formatClock(new Date(), data.person.timeZone); };
    tick();
    setInterval(tick, 30000);

    var footer = document.querySelector(".site-footer");
    if (footer) {
      footer.innerHTML = '<div class="container footer-inner"><span>© 2026 ' + PF.lib.esc(data.person.name) +
        '</span><span>Built with HTML, CSS & GSAP · Semarang, Indonesia</span></div>';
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
  };
})();
