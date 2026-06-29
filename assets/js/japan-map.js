/* =========================================================
   SHOUEI — Japan Network Map (accurate silhouette)
   Renders a recognisable map of Japan from real coastline
   geometry (window.ShoueiGeo), then overlays a luminous
   corporate network: 広島本社 ⇄ 神戸支店 linked by a golden
   light line, with the network expanding nationwide.
   ========================================================= */
(function () {
  "use strict";

  function createMap(canvas, options) {
    options = options || {};
    var GEO = window.ShoueiGeo;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, pad = options.pad || 0.1;
    var rafId = null, running = false, t0 = performance.now();
    var onLayout = options.onLayout;
    var fit = { x0: 0, y0: 0, w: 1, h: 1 };
    var silhouette = null, glowPath = null;

    if (!GEO) { return { start: function () {}, stop: function () {}, resize: function () {}, drawOnce: function () {}, anchorScreen: function () { return { x: 0, y: 0 }; } }; }

    function computeFit() {
      var innerW = W * (1 - pad * 2), innerH = H * (1 - pad * 2);
      var aspect = GEO.aspect;
      var drawW, drawH;
      if (innerW / innerH > aspect) { drawH = innerH; drawW = innerH * aspect; }
      else { drawW = innerW; drawH = innerW / aspect; }
      fit.w = drawW; fit.h = drawH;
      fit.x0 = (W - drawW) / 2;
      fit.y0 = (H - drawH) / 2;
    }
    function PX(nx) { return fit.x0 + nx * fit.w; }
    function PY(ny) { return fit.y0 + ny * fit.h; }

    function buildPaths() {
      silhouette = new Path2D();
      GEO.polys.forEach(function (poly) {
        for (var i = 0; i < poly.length; i++) {
          var x = PX(poly[i][0]), y = PY(poly[i][1]);
          if (i === 0) silhouette.moveTo(x, y); else silhouette.lineTo(x, y);
        }
        silhouette.closePath();
      });
    }

    function anchorScreen(name) {
      var c = GEO.cities[name];
      return { x: PX(c.x) / dpr, y: PY(c.y) / dpr };
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width) * dpr;
      H = Math.max(1, rect.height) * dpr;
      canvas.width = W; canvas.height = H;
      computeFit();
      buildPaths();
      if (typeof onLayout === "function") {
        onLayout({ kobe: anchorScreen("kobe"), hiroshima: anchorScreen("hiroshima") });
      }
    }

    // Network links — from the two bases, spreading out across Japan.
    var LINKS = [
      { a: "hiroshima", b: "kobe", primary: true },
      { a: "kobe", b: "osaka" }, { a: "kobe", b: "nagoya" },
      { a: "nagoya", b: "tokyo" }, { a: "kobe", b: "takamatsu" },
      { a: "hiroshima", b: "okayama" }, { a: "hiroshima", b: "fukuoka" },
      { a: "kobe", b: "kanazawa" }, { a: "tokyo", b: "niigata" },
      { a: "tokyo", b: "sendai" }, { a: "sendai", b: "sapporo" }
    ];

    function quad(p0, pc, p1, t) {
      var mt = 1 - t;
      return {
        x: mt * mt * p0.x + 2 * mt * t * pc.x + t * t * p1.x,
        y: mt * mt * p0.y + 2 * mt * t * pc.y + t * t * p1.y
      };
    }

    function draw(now) {
      var time = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);

      // ambient backdrop glow
      var bg = ctx.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, Math.max(W, H) * 0.7);
      bg.addColorStop(0, "rgba(40,82,150,0.22)");
      bg.addColorStop(0.6, "rgba(16,42,82,0.10)");
      bg.addColorStop(1, "rgba(8,21,43,0)");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // ---- landmass silhouette ----
      ctx.save();
      ctx.shadowColor = "rgba(120,170,240,0.55)";
      ctx.shadowBlur = 26 * dpr;
      var grad = ctx.createLinearGradient(0, fit.y0, 0, fit.y0 + fit.h);
      grad.addColorStop(0, "rgba(58,104,170,0.95)");
      grad.addColorStop(0.5, "rgba(34,72,128,0.95)");
      grad.addColorStop(1, "rgba(18,44,86,0.96)");
      ctx.fillStyle = grad;
      ctx.fill(silhouette);
      ctx.restore();

      // moving sheen across the land
      ctx.save();
      ctx.clip(silhouette);
      var sweep = (time * 0.10) % 1.4 - 0.2;
      var sg = ctx.createLinearGradient(
        fit.x0 + (sweep - 0.18) * fit.w, fit.y0,
        fit.x0 + (sweep + 0.18) * fit.w, fit.y0 + fit.h
      );
      sg.addColorStop(0, "rgba(180,210,255,0)");
      sg.addColorStop(0.5, "rgba(190,218,255,0.22)");
      sg.addColorStop(1, "rgba(180,210,255,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(fit.x0, fit.y0, fit.w, fit.h);
      ctx.restore();

      // coastline stroke (gold)
      ctx.save();
      ctx.shadowColor = "rgba(207,167,90,0.5)";
      ctx.shadowBlur = 6 * dpr;
      ctx.lineWidth = 1.1 * dpr;
      ctx.strokeStyle = "rgba(214,182,118,0.7)";
      ctx.stroke(silhouette);
      ctx.restore();

      // ---- network links ----
      for (var l = 0; l < LINKS.length; l++) {
        var L = LINKS[l];
        var ca = GEO.cities[L.a], cb = GEO.cities[L.b];
        var a = { x: PX(ca.x), y: PY(ca.y) }, b = { x: PX(cb.x), y: PY(cb.y) };
        // perpendicular control point -> graceful arc
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var dx = b.x - a.x, dy = b.y - a.y;
        var len = Math.hypot(dx, dy) || 1;
        var curve = Math.min(len * 0.22, 70 * dpr);
        var pc = { x: mx + (-dy / len) * curve, y: my + (dx / len) * curve - curve * 0.3 };

        var appear = Math.min(1, Math.max(0, (time - 0.6 - l * 0.32) / 1.2));
        if (appear <= 0) continue;

        // draw partial arc up to "appear"
        ctx.beginPath();
        var steps = 26;
        ctx.moveTo(a.x, a.y);
        for (var s = 1; s <= steps; s++) {
          var t = (s / steps) * appear;
          var p = quad(a, pc, b, t);
          ctx.lineTo(p.x, p.y);
        }
        ctx.lineWidth = (L.primary ? 1.8 : 0.9) * dpr;
        ctx.strokeStyle = L.primary ? "rgba(228,205,146,0.85)" : "rgba(140,180,235,0.40)";
        if (L.primary) { ctx.shadowColor = "rgba(207,167,90,0.7)"; ctx.shadowBlur = 10 * dpr; }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // travelling light pulse
        if (appear >= 1) {
          var loop = (time * (L.primary ? 0.45 : 0.32) + l * 0.17) % 1;
          var pp = quad(a, pc, b, loop);
          var pr = (L.primary ? 3.4 : 2.1) * dpr;
          var pg = ctx.createRadialGradient(pp.x, pp.y, 0, pp.x, pp.y, pr * 4.5);
          pg.addColorStop(0, L.primary ? "rgba(255,244,214,0.98)" : "rgba(190,220,255,0.85)");
          pg.addColorStop(1, "rgba(207,167,90,0)");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y, pr * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ---- city nodes ----
      Object.keys(GEO.cities).forEach(function (k) {
        var c = GEO.cities[k];
        var sp = { x: PX(c.x), y: PY(c.y) };
        var key = !!c.key;
        var base = (key ? 3.4 : 1.7) * dpr;
        var pulse = 1 + (key ? 0.32 : 0.16) * Math.sin(time * 1.7 + c.x * 12);
        var r = base * pulse;

        var g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 5);
        g.addColorStop(0, key ? "rgba(255,244,214,0.95)" : "rgba(180,212,255,0.7)");
        g.addColorStop(0.4, key ? "rgba(207,167,90,0.45)" : "rgba(120,165,220,0.22)");
        g.addColorStop(1, "rgba(207,167,90,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, r * 5, 0, Math.PI * 2); ctx.fill();

        ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
        ctx.fillStyle = key ? "#fbf1d4" : "rgba(226,238,255,0.95)";
        ctx.fill();

        if (key) {
          for (var ri = 0; ri < 2; ri++) {
            var ring = ((time * 0.55 + ri * 0.5) % 1);
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, r + ring * 34 * dpr, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(207,167,90," + (0.55 * (1 - ring)).toFixed(3) + ")";
            ctx.lineWidth = 1.2 * dpr;
            ctx.stroke();
          }
        } else if (options.labels !== false) {
          ctx.font = (8.5 * dpr) + "px 'Cormorant Garamond', serif";
          ctx.fillStyle = "rgba(200,216,240,0.6)";
          ctx.textAlign = "center";
          ctx.fillText(c.en, sp.x, sp.y - r - 6 * dpr);
        }
      });

      if (running) rafId = requestAnimationFrame(draw);
    }

    function start() { if (running) return; running = true; t0 = performance.now(); rafId = requestAnimationFrame(draw); }
    function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }

    var ro = new ResizeObserver(function () { resize(); if (!running) draw(performance.now()); });
    ro.observe(canvas);
    resize();

    return { start: start, stop: stop, resize: resize, anchorScreen: anchorScreen, drawOnce: function () { draw(performance.now()); } };
  }

  window.ShoueiMap = { create: createMap };
})();
