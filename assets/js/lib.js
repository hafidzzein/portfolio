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

  function ph(label, cls, attrs) {
    return '<span class="ph' + (cls ? " " + cls : "") + '" data-ph-label="' + esc(label) + '"' +
      (attrs ? " " + attrs : "") + "></span>";
  }

  function textOrPh(v) { return isPlaceholder(v) ? ph(v.label, "ph-inline") : esc(v); }

  PF.lib = {
    esc: esc, ph: ph, textOrPh: textOrPh,
    PH: PH, isPlaceholder: isPlaceholder, listPlaceholders: listPlaceholders,
    groupTimelineByYear: groupTimelineByYear, formatClock: formatClock,
    nextIndex: nextIndex, fieldById: fieldById
  };
})();
