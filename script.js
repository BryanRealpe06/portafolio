(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----- Language (ES / EN) -----
  var I18N = (function () {
    var KEY = "lang";
    var current = "es";
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === "en" || saved === "es") current = saved;
    } catch (e) {}

    function apply() {
      document.documentElement.setAttribute("lang", current === "en" ? "en" : "es-AR");
      document.body.setAttribute("data-lang", current);

      document.querySelectorAll("[data-en]").forEach(function (el) {
        if (el.getAttribute("data-es") === null) el.setAttribute("data-es", el.innerHTML);
        el.innerHTML = current === "en" ? el.getAttribute("data-en") : el.getAttribute("data-es");
      });
      document.querySelectorAll("[data-en-ph]").forEach(function (el) {
        if (el.getAttribute("data-es-ph") === null) el.setAttribute("data-es-ph", el.getAttribute("placeholder") || "");
        el.setAttribute("placeholder", current === "en" ? el.getAttribute("data-en-ph") : el.getAttribute("data-es-ph"));
      });
      document.querySelectorAll("[data-en-aria]").forEach(function (el) {
        if (el.getAttribute("data-es-aria") === null) el.setAttribute("data-es-aria", el.getAttribute("aria-label") || "");
        el.setAttribute("aria-label", current === "en" ? el.getAttribute("data-en-aria") : el.getAttribute("data-es-aria"));
      });
      document.querySelectorAll(".lang-opt").forEach(function (o) {
        o.classList.toggle("is-active", o.getAttribute("data-lang") === current);
      });
    }

    return {
      init: function () { apply(); },
      set: function (l) {
        current = (l === "en") ? "en" : "es";
        try { localStorage.setItem(KEY, current); } catch (e) {}
        apply();
      },
      toggle: function () { this.set(current === "en" ? "es" : "en"); },
      get: function () { return current; }
    };
  })();

  I18N.init();

  var langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", function () { I18N.toggle(); });
  }

  // ----- Mobile nav toggle -----
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  function closeMobileNav() {
    if (!mobileNav || mobileNav.hasAttribute("hidden")) return;
    mobileNav.setAttribute("hidden", "");
    toggle.setAttribute("aria-expanded", "false");
    toggle.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  function openMobileNav() {
    if (!mobileNav) return;
    mobileNav.removeAttribute("hidden");
    toggle.setAttribute("aria-expanded", "true");
    toggle.classList.add("is-open");
    document.body.classList.add("nav-open");
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      if (mobileNav.hasAttribute("hidden")) openMobileNav();
      else closeMobileNav();
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMobileNav();
        toggle.focus();
      }
    });
  }

  // ----- Header shadow on scroll -----
  var header = document.getElementById("header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 20) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ----- Reveal on scroll -----
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var reveals = document.querySelectorAll(
      ".about-inner > *, .about-inner, " +
      ".section-head, " +
      ".services-grid .service-card, " +
      ".skills-grid .skills-col, " +
      ".brand-grid .brand-card, " +
      ".process-list .process-step, " +
      ".cta-inner, " +
      ".contact-inner > *"
    );

    reveals.forEach(function (el) { el.classList.add("will-reveal"); });

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    reveals.forEach(function (el) { obs.observe(el); });
  }

  // ----- Contact form (frontend validation only) -----
  var form = document.querySelector(".contact-form");
  if (form) {
    var note = form.querySelector(".form-note");
    var fields = form.querySelectorAll("input, textarea");
    var MSG = {
      invalid: {
        es: "Revisá los campos: falta algún dato o el formato no es válido.",
        en: "Please check the fields: something is missing or the format isn't valid."
      },
      success: {
        es: "Gracias — tu mensaje se preparó correctamente. Para una respuesta más rápida, escribime por WhatsApp.",
        en: "Thanks — your message is ready. For a faster reply, reach me on WhatsApp."
      }
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      fields.forEach(function (field) {
        if (!field.checkValidity()) {
          field.classList.add("is-invalid");
          valid = false;
        } else {
          field.classList.remove("is-invalid");
        }
      });

      if (!valid) {
        note.textContent = MSG.invalid[I18N.get()];
        note.classList.remove("is-success");
        note.classList.add("is-error");
        return;
      }

      // No backend wired yet — leave a clear success state.
      note.textContent = MSG.success[I18N.get()];
      note.classList.remove("is-error");
      note.classList.add("is-success");
      form.reset();
    });

    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.checkValidity()) field.classList.remove("is-invalid");
      });
    });
  }

  // ----- Projects coverflow -----
  var coverflow = document.getElementById("coverflow");
  if (coverflow) {
    var cards = Array.prototype.slice.call(coverflow.querySelectorAll(".cf-card"));
    var dotsWrap = document.getElementById("cf-dots");
    var prevBtn = document.querySelector('.cf-arrow[data-dir="-1"]');
    var nextBtn = document.querySelector('.cf-arrow[data-dir="1"]');
    var dots = [];

    cards.forEach(function (card, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "cf-dot";
      dot.setAttribute("aria-label", "Ir al proyecto " + (i + 1));
      dot.addEventListener("click", function () { scrollToCard(i); });
      if (dotsWrap) dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function viewCenter() {
      var r = coverflow.getBoundingClientRect();
      return r.left + r.width / 2;
    }
    function cardCenter(card) {
      var r = card.getBoundingClientRect();
      return r.left + r.width / 2;
    }
    function nearestIndex() {
      var c = viewCenter(), best = 0, bestDist = Infinity;
      cards.forEach(function (card, i) {
        var d = Math.abs(cardCenter(card) - c);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    function render() {
      var c = viewCenter();
      var width = coverflow.getBoundingClientRect().width || 1;
      var active = nearestIndex();
      cards.forEach(function (card, i) {
        var offset = (cardCenter(card) - c) / width;
        var k = Math.max(-1.1, Math.min(1.1, offset * 1.9));
        var rotate = prefersReducedMotion ? 0 : -k * 42;
        var scale = 1 - Math.min(Math.abs(k) * 0.22, 0.34);
        var tz = prefersReducedMotion ? 0 : -Math.abs(k) * 150;
        card.style.transform =
          "translateZ(" + tz.toFixed(1) + "px) rotateY(" + rotate.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
        card.style.opacity = (1 - Math.min(Math.abs(k) * 0.45, 0.5)).toFixed(3);
        card.style.zIndex = String(100 - Math.round(Math.abs(offset) * 100));
        card.classList.toggle("is-active", i === active);
      });
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === active); });
      if (prevBtn) prevBtn.disabled = active === 0;
      if (nextBtn) nextBtn.disabled = active === cards.length - 1;
    }

    function scrollToCard(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var delta = cardCenter(cards[i]) - viewCenter();
      coverflow.scrollTo({
        left: coverflow.scrollLeft + delta,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    }

    var ticking = false;
    coverflow.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { render(); ticking = false; });
    }, { passive: true });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(render, 120);
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { scrollToCard(nearestIndex() - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { scrollToCard(nearestIndex() + 1); });

    coverflow.setAttribute("tabindex", "0");
    coverflow.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollToCard(nearestIndex() - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); scrollToCard(nearestIndex() + 1); }
    });

    // Drag with mouse (touch uses native scroll + snap)
    var dragging = false, startX = 0, startLeft = 0, moved = false;
    coverflow.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      dragging = true; moved = false;
      startX = e.clientX; startLeft = coverflow.scrollLeft;
      coverflow.classList.add("is-grabbing");
    });
    coverflow.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      coverflow.scrollLeft = startLeft - dx;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      coverflow.classList.remove("is-grabbing");
      scrollToCard(nearestIndex());
    }
    coverflow.addEventListener("pointerup", endDrag);
    coverflow.addEventListener("pointercancel", endDrag);
    coverflow.addEventListener("pointerleave", endDrag);
    // Avoid following a link when the pointer was dragged
    coverflow.querySelectorAll("a.cf-link").forEach(function (lnk) {
      lnk.addEventListener("click", function (e) { if (moved) e.preventDefault(); });
    });

    requestAnimationFrame(function () {
      render();
      setTimeout(render, 80);
    });
    window.addEventListener("load", function () { setTimeout(render, 100); });
  }

  // ----- Footer year -----
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
