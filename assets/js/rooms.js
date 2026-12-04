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
})();
