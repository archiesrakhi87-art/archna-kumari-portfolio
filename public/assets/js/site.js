// Small vanilla helpers shared by both pages: mobile menu, pause-motion toggle,
// count-up numbers, pipeline indexes, copy buttons and the tile spotlight.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ----- motion on/off. The inline script in <head> sets the starting state
  // (off when the device asks for reduced motion, or after "Pause motion").
  var KEY = "ak-motion";
  function paused() { return !root.classList.contains("motion-ok"); }
  function setMotion(p, save) {
    root.classList.toggle("motion-ok", !p);
    if (p) root.setAttribute("data-motion", "paused"); else root.removeAttribute("data-motion");
    document.querySelectorAll(".motion-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", p ? "true" : "false");
      b.setAttribute("aria-label", p ? "Play motion" : "Pause motion");
    });
    if (save) { try { localStorage.setItem(KEY, p ? "paused" : "on"); } catch (e) {} }
    if (!p) revealAll();
  }
  var revealAll = function () {};

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    setMotion(paused(), false);
    document.querySelectorAll(".motion-btn").forEach(function (b) {
      b.addEventListener("click", function () { setMotion(!paused(), true); });
    });

    // ----- scroll reveals: blocks fade up, pipeline nodes light up in turn
    var rvSel = "#projects .tile, .wf-card, .card, .tl, .cert, .lesson, .services, .side-card, .cmd, .facts li, section h2, section .sub, .phases .card, .narrow > p, table";
    var blocks = [];
    document.querySelectorAll(rvSel).forEach(function (el) {
      if (el.closest(".hero, .cs-hero, .contact")) return;
      el.classList.add("rv"); blocks.push(el);
    });
    // stagger siblings in the same grid
    blocks.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains("rv"); });
      el.style.setProperty("--d", String(Math.min(sibs.indexOf(el), 5)));
    });
    var flows = document.querySelectorAll(".flow");
    flows.forEach(function (f) { f.classList.add("rvf"); });
    if ("IntersectionObserver" in window) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      blocks.forEach(function (el) { rio.observe(el); });
      flows.forEach(function (el) { rio.observe(el); });
      revealAll = function () { blocks.concat(Array.prototype.slice.call(flows)).forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); }); };
    } else {
      blocks.forEach(function (el) { el.classList.add("in"); });
      flows.forEach(function (el) { el.classList.add("in"); });
    }

    // ----- mobile menu
    var btn = document.querySelector(".menu-btn");
    var nav = btn && document.getElementById(btn.getAttribute("aria-controls"));
    if (btn && nav) {
      var links = nav.querySelectorAll("a");
      var close = function (focusBtn) {
        nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
        if (focusBtn) btn.focus();
      };
      btn.addEventListener("click", function () {
        var open = !nav.classList.contains("open");
        nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (open && links[0]) links[0].focus();
      });
      links.forEach(function (a) { a.addEventListener("click", function () { close(false); }); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) close(true); });
      document.addEventListener("click", function (e) {
        if (nav.classList.contains("open") && !nav.contains(e.target) && !btn.contains(e.target)) close(false);
      });
    }

    // ----- pipeline node indexes for the scroll-driven light-up
    document.querySelectorAll(".flow").forEach(function (flow) {
      var i = 0;
      flow.querySelectorAll(".node, .arrow").forEach(function (el) { el.style.setProperty("--i", String(i++)); });
    });

    // ----- count-up numbers. The real value is in the HTML from the start.
    var nums = document.querySelectorAll("[data-count]");
    nums.forEach(function (el) {
      var text = el.textContent.trim();
      var m = text.match(/^(\d+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = text;
      el.parentNode.insertBefore(sr, el);
      el.setAttribute("aria-hidden", "true");
      el.dataset.target = m[1]; el.dataset.rest = m[2];
      el.dataset.dec = (m[1].split(".")[1] || "").length;
    });
    function run(el) {
      var target = parseFloat(el.dataset.target), dec = +el.dataset.dec, rest = el.dataset.rest;
      var final = el.dataset.target + rest;
      if (paused() || !target) { el.textContent = final; return; }
      var t0 = null, D = 1200;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * e).toFixed(dec) + rest;
        if (p < 1) requestAnimationFrame(step); else { el.textContent = final; el.classList.add("pop"); }
      }
      el.textContent = (0).toFixed(dec) + rest;
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window && nums.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
      }, { threshold: 0.6 });
      nums.forEach(function (el) { if (el.dataset.target) io.observe(el); });
    }

    // ----- copy buttons
    var live = document.getElementById("copy-status");
    document.querySelectorAll("button.copy").forEach(function (b) {
      b.addEventListener("click", function () {
        var text = b.getAttribute("data-copy") || "";
        var done = function () {
          b.classList.add("done"); b.textContent = "Copied";
          if (live) live.textContent = "Copied to the clipboard";
          setTimeout(function () { b.classList.remove("done"); b.textContent = "Copy"; if (live) live.textContent = ""; }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      });
    });

    // ----- tile spotlight (fine pointers only)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".tile").forEach(function (t) {
        var raf = 0, x = 0, y = 0;
        t.addEventListener("pointermove", function (e) {
          var r = t.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
          if (!raf) raf = requestAnimationFrame(function () { raf = 0; t.style.setProperty("--mx", x + "px"); t.style.setProperty("--my", y + "px"); });
        });
      });
    }
  });
})();
