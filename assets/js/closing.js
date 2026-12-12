/* Home endings: stars falling through My story, the tear-off pass, and the collaboration note. */
(function () {
  var PF = (window.PF = window.PF || {});
  var STARS = 34;
  var TEAR = 80; // px of drag that tears the stub off
  var TOPICS = ["Internship", "Finance or data work", "Audit or AI", "Event collaboration", "Just saying hi"];

  var animated = function () { return !!(PF.animEnabled && PF.animEnabled()); };

  /* ---------- Falling stars ---------- */
  /* rise = true makes the stars climb instead of fall (the gallery uses that). */
  function addRain(host, rise) {
    var rain = document.createElement("div");
    rain.className = "rain" + (rise ? " rise" : "");
    rain.setAttribute("aria-hidden", "true");
    var html = "";
    for (var i = 0; i < STARS; i++) {
      // Fixed pseudo-random spread: the same sky on every visit.
      var r = function (k) { var x = Math.sin((i + 1) * k) * 10000; return x - Math.floor(x); };
      var dur = 7 + r(12.9) * 9;
      html += '<i style="left:' + (r(78.2) * 100).toFixed(2) + "%;--d:" + dur.toFixed(2) + "s;--delay:-" + (r(37.7) * dur).toFixed(2) +
        "s;--len:" + Math.round(18 + r(4.1) * 60) + "px;--o:" + (0.25 + r(93.9) * 0.6).toFixed(2) + ";--at:" + (r(51.3) * 100).toFixed(1) + '%"></i>';
    }
    rain.innerHTML = html;
    host.insertBefore(rain, host.firstChild);
  }

  PF.addRain = addRain;

  /* ---------- Collaboration note ---------- */
  function copy(text, area) {
    var manual = function () {
      area.focus();
      area.select();
      try { return document.execCommand("copy"); } catch (e) { return false; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, manual);
    }
    return Promise.resolve(manual());
  }

  function createForm(data) {
    var lib = PF.lib, p = data.person, links = p.links;
    var out = ' target="_blank" rel="noopener"';
    var d = document.createElement("dialog");
    d.className = "collab";
    d.setAttribute("aria-labelledby", "collab-title");
    d.setAttribute("data-lenis-prevent", "");
    d.innerHTML =
      '<button class="collab-close" type="button" aria-label="Close">×</button>' +
      '<div class="collab-grid">' +
        '<div class="collab-side">' +
          '<p class="sec-label">Direct note</p>' +
          '<h2 class="display" id="collab-title">Start a <span class="punch">conversation.</span></h2>' +
          "<p>This site sends nothing by itself. Your note is copied as ready-to-paste text and my LinkedIn opens: paste it into a message there.</p>" +
          "<p>Not connected yet? Send a connection request first. Its note holds 300 characters, so keep it short or send the rest after.</p>" +
          "<p>" + lib.esc(p.location) + "</p>" +
          '<p class="collab-links"><a href="' + lib.esc(links.linkedin) + '"' + out + '>LinkedIn ↗</a><a href="' + lib.esc(links.github) + '"' + out + ">GitHub ↗</a></p>" +
        "</div>" +
        "<div>" +
          '<form class="collab-form">' +
            '<label>Your name *<input name="name" required maxlength="80" autocomplete="name" placeholder="Your name" pattern=".*\\S.*"></label>' +
            '<label>Company or organisation<input name="org" maxlength="100" autocomplete="organization" placeholder="Optional"></label>' +
            "<fieldset><legend>Topic</legend>" + TOPICS.map(function (t, i) {
              return '<button class="topic" type="button" data-topic="' + lib.esc(t) + '" aria-pressed="' + (i === 0) + '">' + lib.esc(t) + "</button>";
            }).join("") + "</fieldset>" +
            '<label>Message *<textarea name="message" required maxlength="1000" rows="5" placeholder="What are you working on, and how could I help?"></textarea><small class="count">0 / 1000</small></label>' +
            '<button class="btn-gold" type="submit">Copy &amp; open LinkedIn <span aria-hidden="true">→</span></button>' +
          "</form>" +
          '<div class="collab-done" hidden>' +
            '<p class="done-text" role="status"></p>' +
            '<textarea readonly rows="8" aria-label="Your note"></textarea>' +
            '<p class="done-actions"><a class="btn-gold" href="' + lib.esc(links.linkedin) + '"' + out + '>Open LinkedIn ↗</a><button class="btn-ghost" type="button" data-edit>Edit note</button></p>' +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(d);

    var form = d.querySelector("form"), done = d.querySelector(".collab-done"), area = done.querySelector("textarea");
    var message = form.querySelector("textarea"), count = form.querySelector(".count");
    var topic = TOPICS[0];
    d.querySelector(".collab-close").addEventListener("click", function () { d.close(); });
    form.querySelectorAll(".topic").forEach(function (b) {
      b.addEventListener("click", function () {
        topic = b.dataset.topic;
        form.querySelectorAll(".topic").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      });
    });
    message.addEventListener("input", function () { count.textContent = message.value.length + " / 1000"; });
    done.querySelector("[data-edit]").addEventListener("click", function () { done.hidden = true; form.hidden = false; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!message.value.trim()) { message.value = ""; form.reportValidity(); return; }
      var note = lib.collabText(p.shortName, { name: form.elements.name.value, org: form.elements.org.value, topic: topic, message: message.value });
      area.value = note;
      form.hidden = true;
      done.hidden = false;
      var text = done.querySelector(".done-text");
      // Copy and open inside the click itself, or the browser blocks both.
      var copied = copy(note, area);
      window.open(links.linkedin, "_blank", "noopener");
      copied.then(function (ok) {
        text.textContent = ok ? "Copied. Paste it into a LinkedIn message and press send." : "Select the note below, copy it, then paste it into a LinkedIn message.";
      });
    });
    return d;
  }

  /* ---------- The tear-off stub ---------- */
  /* The jagged tear line. Both pieces use the same teeth, so they fit back together: the card is clipped on the right,
     the stub on the left, and each point moves by --tear (0 joined, 1 torn). Fixed pseudo-random teeth, same on every visit. */
  var OVERLAP = 8; // px the stub box reaches back into the card (matches .piece-stub margin-left)
  function tearEdges(ticket) {
    var n = 16, card = ["0 0"], stub = [], ys = [], us = [];
    for (var i = 0; i <= n; i++) {
      var k = Math.sin((i + 1) * 91.7) * 10000;
      us.push(i === 0 || i === n ? OVERLAP / 2 : 1 + (k - Math.floor(k)) * (OVERLAP - 2));
      ys.push((i / n * 100).toFixed(2) + "%");
    }
    us.forEach(function (u, i) {
      card.push("calc(100% - " + OVERLAP + "px + var(--tear) * " + u.toFixed(2) + "px) " + ys[i]);
      stub.push("calc(var(--tear) * " + u.toFixed(2) + "px) " + ys[i]);
    });
    card.push("0 100%");
    stub.push("100% 100%", "100% 0");
    ticket.style.setProperty("--edge-card", "polygon(" + card.join(",") + ")");
    ticket.style.setProperty("--edge-stub", "polygon(" + stub.join(",") + ")");
  }

  /* Flecks of paper along the seam. */
  function burst(ticket, wrap) {
    for (var i = 0; i < 26; i++) {
      var s = document.createElement("i");
      s.className = "shred" + (i % 5 === 0 ? " gold" : "");
      s.style.left = (wrap.offsetLeft + Math.random() * 8) + "px";
      s.style.top = (Math.random() * ticket.offsetHeight) + "px";
      s.style.setProperty("--s", (2 + Math.random() * 4).toFixed(1) + "px");
      s.style.setProperty("--x", (Math.random() * 150 - 30) + "px");
      s.style.setProperty("--y", (Math.random() * 150 - 20) + "px");
      ticket.appendChild(s);
      setTimeout(s.remove.bind(s), 950);
    }
  }

  PF.initClosing = function (data) {
    var story = document.getElementById("story");
    if (story) addRain(story);

    var host = document.getElementById("contact");
    if (!host) return;
    var ticket = host.querySelector(".ticket"), stub = host.querySelector(".pass-stub");
    if (!ticket || !stub) return;
    var wrap = stub.parentNode; // the piece that moves; the button inside it is what you grab
    tearEdges(ticket);
    var form = null, opener = null, drag = null, dragged = false, pending = false;

    function open(from) {
      opener = from;
      if (!form) {
        form = createForm(data);
        form.addEventListener("close", function () {
          ticket.classList.remove("torn");
          ticket.style.removeProperty("--tear");
          wrap.style.transform = "";
          if (PF.lenis) PF.lenis.start();
          if (opener) opener.focus({ preventScroll: true });
        });
      }
      if (!form.open) form.showModal();
      if (PF.lenis) PF.lenis.stop();
    }

    function tear() {
      if (pending || ticket.classList.contains("torn")) return;
      if (!animated()) { ticket.classList.add("torn"); open(stub); return; }
      pending = true;
      // The last strip rips: the stub swings right open for a beat, then comes away and falls.
      ticket.classList.add("tearing");
      ticket.style.setProperty("--tear", "1");
      wrap.style.transform = "translate(14px, -6px) rotate(28deg)";
      setTimeout(function () {
        ticket.classList.remove("tearing");
        ticket.classList.add("torn"); // .torn holds --tear at 1 from here on
        ticket.style.removeProperty("--tear");
        wrap.style.transform = "";
        burst(ticket, wrap);
      }, 120);
      setTimeout(function () { pending = false; open(stub); }, 920); // let the stub fall away first
    }

    stub.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragged = false;
      drag = { x: e.clientX, id: e.pointerId, dx: 0 };
      try { stub.setPointerCapture(e.pointerId); } catch (err) { /* not all pointers support capture */ }
    });
    stub.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = Math.max(0, e.clientX - drag.x);
      if (Math.abs(e.clientX - drag.x) > 6) dragged = true;
      if (!dragged) return;
      ticket.classList.add("tearing");
      // The stub peels away from the top while its bottom corner still holds, and the teeth open along the seam.
      var pull = Math.min(drag.dx, 160);
      ticket.style.setProperty("--tear", Math.min(1, pull / 24).toFixed(2));
      wrap.style.transform = "translate(" + pull * 0.1 + "px, " + -pull * 0.03 + "px) rotate(" + pull * 0.17 + "deg)";
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var far = e.type === "pointerup" && drag.dx >= TEAR;
      drag = null;
      ticket.classList.remove("tearing");
      if (dragged) setTimeout(function () { dragged = false; }, 300); // swallow the click that ends a drag
      if (far) tear();
      else { wrap.style.transform = ""; ticket.style.removeProperty("--tear"); } // springs back, teeth close
    }
    stub.addEventListener("pointerup", release);
    stub.addEventListener("pointercancel", release);
    stub.addEventListener("click", function () { if (!dragged) tear(); });

    var button = host.querySelector("[data-collab]");
    if (button) button.addEventListener("click", function () { open(button); });
  };
})();
