/* =========================================================
   SHOUEI — Site interactions
   loader · header · mobile nav · reveal · parallax · counters
   scrollspy · section map · contact · service worker
   ========================================================= */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Loader ---------- */
  (function () {
    var loader = $("#loader");
    if (!loader) return;
    var done = false;
    var hide = function () { if (done) return; done = true; loader.classList.add("is-done"); };
    document.body.classList.add("is-ready"); // ensure cinematic bars retract
    if (/[?&]nointro\b/.test(location.search)) { loader.parentNode.removeChild(loader); return; }
    window.addEventListener("load", function () { window.setTimeout(hide, 650); });
    // safety: never trap the user behind the curtain if assets are slow
    window.setTimeout(hide, 1800);
  })();

  /* ---------- Year ---------- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Header scroll state ---------- */
  var header = $("#header");
  var toTop = $("#toTop");
  function onScroll() {
    var sc = window.scrollY || document.documentElement.scrollTop;
    if (header) header.setAttribute("data-state", sc > 60 ? "scrolled" : "top");
    if (toTop) toTop.classList.toggle("is-shown", sc > 600);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Mobile nav ---------- */
  var navToggle = $("#navToggle");
  function closeNav() {
    document.body.classList.remove("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  }
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
  }
  $$(".drawer__link").forEach(function (a) { a.addEventListener("click", closeNav); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- Smooth anchor offset (account for fixed header) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      var hh = (header ? header.querySelector(".header__bar").offsetHeight : 70);
      var top = target.getBoundingClientRect().top + window.scrollY - hh + 1;
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var sibs = el.parentElement ? $$("[data-reveal-stagger]", el.parentElement) : [];
          var idx = sibs.indexOf(el);
          el.style.transitionDelay = (idx > 0 ? idx * 0.12 : 0) + "s";
          el.classList.add("is-in");
          ro.unobserve(el);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Parallax ---------- */
  var parallaxEls = $$("[data-parallax]");
  if (parallaxEls.length && !reduceMotion) {
    var ticking = false;
    var applyParallax = function () {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
        var offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        el.style.transform = "translate3d(0," + (-offset).toFixed(1) + "px,0) scale(1.12)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(applyParallax); ticking = true; }
    }, { passive: true });
    applyParallax();
  }

  /* ---------- Number counters ---------- */
  var counters = $$("[data-count]");
  if (counters.length) {
    var seen = false;
    var startCounts = function () {
      if (seen) return; seen = true;
      counters.forEach(function (el) {
        var goal = parseInt(el.getAttribute("data-count"), 10) || 0;
        if (reduceMotion) { el.textContent = goal; return; }
        var dur = 1600, t0 = performance.now();
        var step = function (now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(goal * eased);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };
    if ("IntersectionObserver" in window) {
      var cObs = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { if (en.isIntersecting) { startCounts(); cObs.disconnect(); } });
      }, { threshold: 0.4 });
      var statsZone = $(".stats"); if (statsZone) cObs.observe(statsZone);
    } else { startCounts(); }
  }

  /* ---------- Scrollspy (active nav) ---------- */
  var sections = ["hero", "company", "business", "estate", "recruit", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = $$(".nav__link");
  function setCurrent(id) {
    navLinks.forEach(function (a) {
      a.classList.toggle("is-current", a.getAttribute("href") === "#" + id);
    });
  }
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setCurrent(en.target.id);
      });
    }, { threshold: 0.5, rootMargin: "-20% 0px -40% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Section Japan map + pin positioning ---------- */
  var sectionCanvas = $("#sectionMapCanvas");
  if (sectionCanvas && window.ShoueiMap) {
    var pinKobe = $(".pin--kobe");
    var pinHiro = $(".pin--hiroshima");
    var placePins = function (anchors) {
      if (pinKobe) { pinKobe.style.left = anchors.kobe.x + "px"; pinKobe.style.top = anchors.kobe.y + "px"; }
      if (pinHiro) { pinHiro.style.left = anchors.hiroshima.x + "px"; pinHiro.style.top = anchors.hiroshima.y + "px"; }
    };
    var sMap = window.ShoueiMap.create(sectionCanvas, { pad: 0.16, onLayout: placePins });
    if ("IntersectionObserver" in window && !reduceMotion) {
      var mObs = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) sMap.start(); else sMap.stop();
        });
      }, { threshold: 0.12 });
      mObs.observe(sectionCanvas);
    } else {
      sMap.drawOnce();
    }
  }

  /* ---------- Contact form (front-end demo handler) ---------- */
  var form = $(".contact__form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = $("#formNote");
      var name = $("#f-name"), email = $("#f-email"), msg = $("#f-msg");
      if (!name.value.trim() || !email.value.trim() || !msg.value.trim()) {
        if (note) { note.style.color = "#b4452f"; note.textContent = "必須項目をご入力ください。"; }
        return;
      }
      if (note) {
        note.style.color = "";
        note.textContent = "お問い合わせありがとうございます。担当者より折り返しご連絡いたします。";
      }
      form.reset();
    });
  }

  /* ---------- Service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline still works without */ });
    });
  }
})();
