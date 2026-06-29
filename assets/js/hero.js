/* =========================================================
   SHOUEI — Cinematic Hero
   A looping ~22s film-like sequence:
   1) establishing  2) Japan network  3) Hiroshima
   4) Kobe  5) services montage  6) logo lock-up
   Plus an ambient particle field (light dust).
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var hero = document.getElementById("hero");
  if (!hero) return;

  var scenes = Array.prototype.slice.call(hero.querySelectorAll(".scene"));
  var copies = Array.prototype.slice.call(hero.querySelectorAll(".hero__line"));
  var dotsWrap = document.getElementById("heroDots");

  // scene index -> { dur(ms), copy: data-copy value or null }
  var TIMELINE = [
    { dur: 4200, copy: "1" },
    { dur: 4600, copy: "2" },
    { dur: 3600, copy: null },
    { dur: 3600, copy: null },
    { dur: 3600, copy: "5" },
    { dur: 4200, copy: "6" }
  ];

  var current = -1;
  var timer = null;

  function showCopy(val) {
    copies.forEach(function (c) {
      c.classList.toggle("is-shown", c.getAttribute("data-copy") === val);
    });
  }

  function setScene(i) {
    if (i === current) return;
    current = ((i % scenes.length) + scenes.length) % scenes.length;
    scenes.forEach(function (s, idx) {
      // re-trigger ken-burns / montage animations by toggling class
      s.classList.toggle("is-active", idx === current);
    });
    showCopy(TIMELINE[current].copy);
    if (dotsWrap) {
      Array.prototype.forEach.call(dotsWrap.children, function (d, idx) {
        d.classList.toggle("is-active", idx === current);
      });
    }
  }

  function advance() {
    var next = (current + 1) % scenes.length;
    setScene(next);
    timer = window.setTimeout(advance, TIMELINE[next].dur);
  }

  function jumpTo(i) {
    window.clearTimeout(timer);
    setScene(i);
    if (!reduceMotion) timer = window.setTimeout(advance, TIMELINE[current].dur);
  }

  // build dots
  if (dotsWrap) {
    TIMELINE.forEach(function (_, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "シーン " + (idx + 1) + " を表示");
      b.addEventListener("click", function () { jumpTo(idx); });
      dotsWrap.appendChild(b);
    });
  }

  // ----- Japan map inside hero scene 2 -----
  var mapCanvas = document.getElementById("mapCanvas");
  if (mapCanvas && window.ShoueiMap) {
    var heroMap = window.ShoueiMap.create(mapCanvas, { pad: 0.14 });
    heroMap.start();
  }

  // ----- start sequence -----
  // retract the cinematic letterbox bars once the stage is mounted
  window.requestAnimationFrame(function () { document.body.classList.add("is-ready"); });

  if (reduceMotion) {
    setScene(0);
  } else {
    setScene(0);
    timer = window.setTimeout(advance, TIMELINE[0].dur);
  }

  // pause when tab hidden (battery friendly)
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      window.clearTimeout(timer);
    } else if (!reduceMotion) {
      timer = window.setTimeout(advance, 1200);
    }
  });

  /* ======================= Particle field ======================= */
  var pc = document.getElementById("particleCanvas");
  if (!pc || reduceMotion) return;
  var ctx = pc.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W, H, particles;

  function resize() {
    var r = hero.getBoundingClientRect();
    W = pc.width = Math.max(1, r.width) * dpr;
    H = pc.height = Math.max(1, r.height) * dpr;
    var count = Math.round((r.width * r.height) / 26000);
    count = Math.max(40, Math.min(140, count));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: (Math.random() * 1.6 + 0.4) * dpr,
        vx: (Math.random() - 0.5) * 0.18 * dpr,
        vy: (-Math.random() * 0.35 - 0.05) * dpr,
        a: Math.random() * 0.5 + 0.15,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.8 + 0.3
      });
    }
  }

  function tick(now) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      var tw = p.a * (0.6 + 0.4 * Math.sin(now / 1000 * p.sp + p.ph));
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, "rgba(244,227,178," + tw.toFixed(3) + ")");
      g.addColorStop(1, "rgba(244,227,178,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  requestAnimationFrame(tick);
})();
