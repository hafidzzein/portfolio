/* PF.playInk — canvas 2D ink spreading from a point (no WebGL).
 * The blob grows in the target theme's background colour; its edge is modulated by summed
 * sines, and thin tendrils run ahead of it. apply() fires once the viewport is covered,
 * then the canvas fades out and is removed. */
(function () {
  var PF = (window.PF = window.PF || {});

  function rand(a, b) { return a + Math.random() * (b - a); }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  PF.playInk = function (opts, apply) {
    return new Promise(function (resolve) {
      var W = window.innerWidth, H = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var x = opts.x, y = opts.y, color = opts.color, duration = opts.duration || 1100;

      var canvas = document.createElement("canvas");
      canvas.className = "ink";
      canvas.setAttribute("aria-hidden", "true");
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.cssText = "position:fixed;inset:0;width:" + W + "px;height:" + H + "px;" +
        "pointer-events:none;z-index:9999;transition:opacity .25s ease;";
      document.body.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);

      var maxR = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));
      var waves = [], nW = 5 + Math.floor(Math.random() * 3);
      for (var i = 0; i < nW; i++) waves.push({ k: 2 + Math.floor(rand(0, 10)), amp: rand(0.02, 0.07), ph: rand(0, 6.28), sp: rand(-1.5, 1.5) });
      var tendrils = [], nT = 6 + Math.floor(Math.random() * 4);
      for (var j = 0; j < nT; j++) tendrils.push({ a: rand(0, 6.28), lead: rand(0.12, 0.32), w: rand(2, 6), bend: rand(-0.35, 0.35) });

      var t0 = performance.now(), done = false;

      function edge(a, R, t) {
        var m = 1;
        for (var i = 0; i < waves.length; i++) m += waves[i].amp * Math.sin(waves[i].k * a + waves[i].ph + waves[i].sp * t);
        return R * m;
      }

      function frame(now) {
        if (done) return;
        var p = Math.min(1, (now - t0) / duration);
        var t = (now - t0) / 1000;
        var R = ease(p) * maxR * 1.18;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;

        ctx.beginPath();
        for (var a = 0; a <= Math.PI * 2 + 0.001; a += 0.025) {
          var r = edge(a, R, t);
          var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.lineCap = "round";
        tendrils.forEach(function (td) {
          var r0 = edge(td.a, R, t) * 0.9;
          var r1 = r0 + td.lead * maxR * (1 - p * 0.6);
          var mid = (r0 + r1) / 2, ab = td.a + td.bend * (1 - p);
          ctx.lineWidth = td.w * (1 + p);
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(td.a) * r0, y + Math.sin(td.a) * r0);
          ctx.quadraticCurveTo(x + Math.cos(ab) * mid, y + Math.sin(ab) * mid,
                               x + Math.cos(td.a + td.bend * 0.4) * r1, y + Math.sin(td.a + td.bend * 0.4) * r1);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + Math.cos(td.a + td.bend * 0.4) * r1, y + Math.sin(td.a + td.bend * 0.4) * r1, td.w * 1.4, 0, Math.PI * 2);
          ctx.fill();
        });

        if (p >= 1) {
          done = true;
          ctx.fillRect(0, 0, W, H);
          apply();
          requestAnimationFrame(function () {
            canvas.style.opacity = "0";
            setTimeout(function () { canvas.remove(); resolve(); }, 270);
          });
          return;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  };
})();
