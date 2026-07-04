/* ==========================================================================
   Momentum – interactions (vanilla JS, no dependencies)
   Everything is progressive-enhancement: if JS fails the page still reads.
   Each behaviour is wrapped in a guard so a page missing an element is fine.
   ========================================================================== */
(function () {
  "use strict";

  /* Utility: run a callback once the DOM is ready. */
  function onReady(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  onReady(function () {
    initMobileMenu();
    initStickyNav();
    initScrollReveal();
    initCountUp();
    initProductTabs();
    initSliders();
    initBackToTop();
    initYear();
    initFaqAccordion();
  });

  /* ------------------------------------------------------------------ */
  /* Mobile navigation drawer                                            */
  /* ------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");
    var backdrop = document.querySelector("[data-menu-backdrop]");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("translate-x-full", !open);
      if (backdrop) {
        backdrop.classList.toggle("opacity-0", !open);
        backdrop.classList.toggle("pointer-events-none", !open);
      }
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("overflow-hidden", open);
    }

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!open);
    });

    if (backdrop) backdrop.addEventListener("click", function () { setOpen(false); });

    // Close when a link is tapped or Escape is pressed.
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sticky navbar: add glass background + shadow after scrolling        */
  /* ------------------------------------------------------------------ */
  function initStickyNav() {
    var nav = document.querySelector("[data-navbar]");
    if (!nav) return;
    var solidClasses = ["glass", "shadow-lg", "shadow-black/30"];

    function update() {
      if (window.scrollY > 24) {
        nav.classList.add.apply(nav.classList, solidClasses);
      } else {
        nav.classList.remove.apply(nav.classList, solidClasses);
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Reveal-on-scroll via IntersectionObserver                           */
  /* ------------------------------------------------------------------ */
  function initScrollReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Animated count-up for statistics                                    */
  /* ------------------------------------------------------------------ */
  function initCountUp() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = 1600;
      var start = null;

      function step(ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        // easeOutCubic
        var eased = 1 - Math.pow(1 - progress, 3);
        var value = target * eased;
        el.textContent = (target % 1 === 0 ? Math.round(value) : value.toFixed(0)) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      nums.forEach(animate);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Product / programs filter tabs                                      */
  /* ------------------------------------------------------------------ */
  function initProductTabs() {
    var tablist = document.querySelector("[data-tabs]");
    if (!tablist) return;
    var tabs = tablist.querySelectorAll("[data-tab]");
    var cards = document.querySelectorAll("[data-category]");

    function activate(tab) {
      var filter = tab.getAttribute("data-tab");
      tabs.forEach(function (t) {
        var active = t === tab;
        t.setAttribute("aria-selected", String(active));
        t.classList.toggle("bg-gradient-gold", active);
        t.classList.toggle("text-ink", active);
        t.classList.toggle("text-white/70", !active);
        t.classList.toggle("border-white/15", !active);
      });
      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var show = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !show);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { activate(tab); });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Horizontal sliders (prev/next arrows scroll the snap container)     */
  /* ------------------------------------------------------------------ */
  function initSliders() {
    document.querySelectorAll("[data-slider]").forEach(function (slider) {
      var track = slider.querySelector("[data-slider-track]");
      if (!track) return;
      var prev = slider.querySelector("[data-slider-prev]");
      var next = slider.querySelector("[data-slider-next]");

      function amount() {
        var first = track.querySelector(".snap-item");
        // scroll by roughly one card (plus gap) or 80% of the viewport width.
        return first ? first.getBoundingClientRect().width + 24 : track.clientWidth * 0.8;
      }
      if (prev) prev.addEventListener("click", function () {
        track.scrollBy({ left: -amount(), behavior: "smooth" });
      });
      if (next) next.addEventListener("click", function () {
        track.scrollBy({ left: amount(), behavior: "smooth" });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Back-to-top button                                                  */
  /* ------------------------------------------------------------------ */
  function initBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      btn.classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Auto-fill current year in footer                                    */
  /* ------------------------------------------------------------------ */
  function initYear() {
    var el = document.querySelector("[data-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ */
  /* FAQ / simple accordion (used on subpages)                           */
  /* ------------------------------------------------------------------ */
  function initFaqAccordion() {
    document.querySelectorAll("[data-accordion] [data-acc-trigger]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var panel = trigger.nextElementSibling;
        var open = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!open));
        var icon = trigger.querySelector("[data-acc-icon]");
        if (icon) icon.style.transform = open ? "rotate(0deg)" : "rotate(45deg)";
        if (panel) {
          panel.style.maxHeight = open ? null : panel.scrollHeight + "px";
        }
      });
    });
  }
})();
