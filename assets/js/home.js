/* Home page sections: hero, doors, timeline, contact. */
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

    host.innerHTML =
      '<div class="container hero-grid">' +
        '<div class="hero-copy">' +
          '<p class="hero-tag" data-hero-in>Accounting student @ UNDIP</p>' +
          '<h1 data-hero-in>Hi, I\'m ' + lib.esc(p.shortName) + ".</h1>" +
          '<p class="hero-iam" data-hero-in>I am a</p>' +
          '<div class="role-wrap" data-hero-in>' +
            '<span class="role-rings" aria-hidden="true"></span>' +
            '<p class="role-card" aria-live="polite">' + lib.esc(p.roles[0]) + "</p>" +
          "</div>" +
          '<div class="hero-ctas" data-hero-in>' +
            '<a class="btn-gold" href="#contact">Let\'s talk <span aria-hidden="true">→</span></a>' +
            '<a class="btn-ghost" href="#doors">See my work</a>' +
          "</div>" +
        "</div>" +
        '<div class="hero-visual" data-hero-in>' + photo +
          '<p class="hero-badge"><span class="dot" aria-hidden="true"></span>' + lib.esc(p.location) + "</p>" +
        "</div>" +
      "</div>" +
      '<div class="container hero-foot" data-hero-in><span>' + lib.esc(p.headline) + '</span><span>Scroll to explore ↓</span></div>';

    var card = host.querySelector(".role-card");
    var i = 0, anim = PF.animEnabled && PF.animEnabled();
    setInterval(function () {
      i = lib.nextIndex(i, p.roles.length);
      var next = p.roles[i];
      if (!anim) { card.textContent = next; return; }
      window.gsap.timeline()
        .to(card, { rotationX: -90, opacity: 0, duration: 0.28, ease: "power2.in", transformOrigin: "50% 0%" })
        .add(function () { card.textContent = next; })
        .fromTo(card, { rotationX: 90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.42, ease: "back.out(1.6)" });
    }, 2600);

    if (anim) {
      window.gsap.from(host.querySelectorAll("[data-hero-in]"), {
        y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity"
      });
    }
  };

  /* ---------- Contact ---------- */
  PF.initContact = function (data) {
    var host = document.getElementById("contact");
    if (!host) return;
    var lib = L(), links = data.person.links;
    var email = lib.isPlaceholder(links.email)
      ? lib.ph(links.email.label, "contact-link", 'data-contact="email"')
      : '<a class="contact-link" data-contact="email" href="mailto:' + lib.esc(links.email) + '">' + lib.esc(links.email) + "</a>";
    var cv = lib.isPlaceholder(data.person.cv) ? ""
      : '<a class="btn-ghost" data-cv href="' + lib.esc(data.person.cv) + '" download>Download CV</a>';

    host.innerHTML =
      '<div class="container contact-inner">' +
        '<p class="eyebrow"><span class="dot" aria-hidden="true"></span>Open to internships & collaboration</p>' +
        "<h2>Got a project? Let's talk.</h2>" +
        '<p class="contact-lead">Finance, data or audit work, internships, or just a question about something here: send me a message and I\'ll get back to you.</p>' +
        '<div class="contact-links">' +
          '<a class="contact-link" data-contact="linkedin" href="' + lib.esc(links.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' +
          '<a class="contact-link" data-contact="github" href="' + lib.esc(links.github) + '" target="_blank" rel="noopener">GitHub ↗</a>' +
          email + cv +
        "</div>" +
      "</div>";
  };
})();
