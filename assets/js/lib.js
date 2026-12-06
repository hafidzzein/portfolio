/* PF.lib — pure helpers, no DOM. Loaded as a classic script so file:// works. */
(function () {
  var PF = (window.PF = window.PF || {});

  function PH(label) { return { __placeholder: true, label: label }; }

  function isPlaceholder(v) { return !!(v && typeof v === "object" && v.__placeholder === true); }

  function listPlaceholders(obj, path) {
    path = path || "";
    if (isPlaceholder(obj)) return [path];
    var out = [];
    if (Array.isArray(obj)) {
      obj.forEach(function (v, i) { out = out.concat(listPlaceholders(v, path + "[" + i + "]")); });
    } else if (obj && typeof obj === "object") {
      Object.keys(obj).forEach(function (k) {
        out = out.concat(listPlaceholders(obj[k], path ? path + "." + k : k));
      });
    }
    return out;
  }

  function groupTimelineByYear(entries) {
    var groups = [], ph = null;
    entries.forEach(function (e) {
      if (isPlaceholder(e.year)) {
        if (!ph) ph = { year: e.year, entries: [] };
        ph.entries.push(e);
        return;
      }
      var g = groups.find(function (x) { return x.year === e.year; });
      if (!g) { g = { year: e.year, entries: [] }; groups.push(g); }
      g.entries.push(e);
    });
    groups.sort(function (a, b) { return b.year - a.year; });
    if (ph) groups.push(ph);
    return groups;
  }

  function formatClock(date, timeZone) {
    var parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: timeZone || "Asia/Jakarta"
    }).formatToParts(date);
    var h = parts.find(function (p) { return p.type === "hour"; }).value;
    var m = parts.find(function (p) { return p.type === "minute"; }).value;
    return (h === "24" ? "00" : h) + ":" + m;
  }

  function nextIndex(i, n) { return (i + 1) % n; }

  function fieldById(data, id) {
    return data.fields.find(function (f) { return f.id === id; });
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* Quick Jump search: every typed word must appear in an item's label or keywords. Label hits (starting with the
     word first) rank above keyword hits; ties keep the original order. */
  function filterJump(items, query) {
    var words = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return items.slice();
    var scored = [];
    items.forEach(function (it, i) {
      var label = it.label.toLowerCase(), hay = label + " " + (it.keys || "").toLowerCase(), score = 0;
      for (var w = 0; w < words.length; w++) {
        if (hay.indexOf(words[w]) < 0) return;
        score += label.indexOf(words[w]) === 0 ? 0 : label.indexOf(words[w]) > 0 ? 1 : 2;
      }
      scored.push({ it: it, score: score, i: i });
    });
    scored.sort(function (a, b) { return a.score - b.score || a.i - b.i; });
    return scored.map(function (s) { return s.it; });
  }

  function ph(label, cls, attrs) {
    return '<span class="ph' + (cls ? " " + cls : "") + '" data-ph-label="' + esc(label) + '"' +
      (attrs ? " " + attrs : "") + "></span>";
  }

  function textOrPh(v) { return isPlaceholder(v) ? ph(v.label, "ph-inline") : esc(v); }

  /* Items written by tools/import_linkedin.py. New ones go above the field's items of the same kind;
     anything the page cannot draw (unknown field, a role without months) is ignored. */
  function mergeImported(data, entries) {
    var added = [];
    (entries || []).forEach(function (e) {
      var field = e && fieldById(data, e.field), it = e && e.item;
      if (!field || !it || !it.title) return;
      var month = /^\d{4}-\d{2}$/;
      if (it.kind !== "cert" && !(it.kind === "role" && month.test(it.start) && month.test(it.end))) return;
      var link = /^https:\/\//.test(it.link) && it.link.indexOf("klc2.kemenkeu.go.id") < 0 ? it.link : null;
      added.push({ field: field, item: { kind: it.kind, title: it.title, org: it.org || "", date: it.date || "", desc: it.desc || "",
        tags: it.tags || [], link: link, image: null, code: it.code || null, start: it.start, end: it.end } });
    });
    // Back to front, so a block of new items keeps its own order.
    added.reverse().forEach(function (a) {
      var items = a.field.items, i = items.findIndex(function (x) { return x.kind === a.item.kind; });
      items.splice(i < 0 ? items.length : i, 0, a.item);
    });
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* Sortable month number of an item (year * 12 + month), -1 when it has no readable date. */
  function itemTime(it) {
    var end = it.kind === "role" && /^(\d{4})-(\d{2})$/.exec(it.end || "");
    if (end) return Number(end[1]) * 12 + Number(end[2]) - 1;
    var found = String(it.date || "").match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/g);
    if (!found) return -1;
    var last = found[found.length - 1].split(" ");
    return Number(last[1]) * 12 + MONTHS.indexOf(last[0]);
  }

  function newest(items) { return items.slice().sort(function (a, b) { return itemTime(b) - itemTime(a); }); }

  function ofKind(field, kind) { return field.items.filter(function (x) { return x.kind === kind; }); }

  function fieldCounts(field) { return { certs: ofKind(field, "cert").length, roles: ofKind(field, "role").length }; }

  function homeStats(data) {
    var certs = [], roles = 0;
    data.fields.forEach(function (f) { certs = certs.concat(ofKind(f, "cert")); roles += ofKind(f, "role").length; });
    return [
      { value: certs.length, label: "Certificates" },
      { value: certs.filter(function (c) { return c.org === "Bloomberg"; }).length, label: "Bloomberg certifications" },
      { value: roles, label: "Roles & committees" },
      { value: data.fields.length, label: "Fields of work" }
    ];
  }

  /* What a room shows of itself on the home page: its newest certificate images, or its newest roles. */
  function roomPreview(field, n) {
    var pictured = ofKind(field, "cert").filter(function (c) { return !!c.image; });
    if (pictured.length) return { kind: "images", items: newest(pictured).slice(0, n) };
    return { kind: "roles", items: newest(ofKind(field, "role")).slice(0, n) };
  }

  /* Every certificate with the room it belongs to, newest first. */
  function allCerts(data) {
    var out = [];
    data.fields.forEach(function (f) { ofKind(f, "cert").forEach(function (it) { out.push({ field: f, item: it }); }); });
    return out.sort(function (a, b) { return itemTime(b.item) - itemTime(a.item); });
  }

  /* Where each tool in data.tools is really used: items carrying its tag, or issued by its platform. */
  function toolUsage(data) {
    return (data.tools || []).map(function (tool) {
      var uses = [], fields = [];
      data.fields.forEach(function (f) {
        f.items.forEach(function (it) {
          var hit = (tool.tag && (it.tags || []).indexOf(tool.tag) >= 0) || (tool.org && String(it.org).indexOf(tool.org) >= 0);
          if (!hit) return;
          uses.push({ field: f, item: it });
          if (fields.indexOf(f.id) < 0) fields.push(f.id);
        });
      });
      uses.sort(function (a, b) { return itemTime(b.item) - itemTime(a.item); });
      return { tool: tool, uses: uses, fields: fields };
    }).filter(function (u) { return u.uses.length > 0; });
  }

  /* The collaboration form's note, ready to paste into a LinkedIn message. */
  function collabText(to, f) {
    var t = function (v) { return String(v || "").trim(); };
    return "Hi " + to + ", I'm " + t(f.name) + (t(f.org) ? " from " + t(f.org) : "") + ".\n" +
      "Topic: " + t(f.topic) + "\n\n" + t(f.message);
  }

  PF.lib = {
    allCerts: allCerts, toolUsage: toolUsage, collabText: collabText,
    itemTime: itemTime, fieldCounts: fieldCounts, homeStats: homeStats, roomPreview: roomPreview,
    mergeImported: mergeImported,
    esc: esc, filterJump: filterJump, ph: ph, textOrPh: textOrPh,
    PH: PH, isPlaceholder: isPlaceholder, listPlaceholders: listPlaceholders,
    groupTimelineByYear: groupTimelineByYear, formatClock: formatClock,
    nextIndex: nextIndex, fieldById: fieldById
  };
})();
