/* Tiny in-browser test harness. Tests register with test(); runAll() executes them. */
(function () {
  var tests = [];
  window.test = function (name, fn) { tests.push({ name: name, fn: fn }); };
  window.assert = function (cond, msg) {
    if (!cond) throw new Error(msg || "assertion failed");
  };
  window.assertEqual = function (actual, expected, msg) {
    var a = JSON.stringify(actual), e = JSON.stringify(expected);
    if (a !== e) throw new Error((msg ? msg + ": " : "") + "expected " + e + ", got " + a);
  };
  window.runAll = async function () {
    var res = { passed: 0, failed: 0, failures: [] };
    for (var i = 0; i < tests.length; i++) {
      try { await tests[i].fn(); res.passed++; }
      catch (err) { res.failed++; res.failures.push({ name: tests[i].name, message: String(err && err.message || err) }); }
    }
    var out = document.getElementById("results");
    if (out) out.textContent = res.passed + " passed, " + res.failed + " failed\n" +
      res.failures.map(function (f) { return "✗ " + f.name + ": " + f.message; }).join("\n");
    window.__results = res;
  };
  window.addEventListener("load", function () { window.runAll(); });
})();
