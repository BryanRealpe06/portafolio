(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      ".projects-grid .project-card, " +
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
        note.textContent = "Revisá los campos: falta algún dato o el formato no es válido.";
        note.classList.remove("is-success");
        note.classList.add("is-error");
        return;
      }

      // No backend wired yet — leave a clear success state.
      note.textContent = "Gracias — tu mensaje se preparó correctamente. Para una respuesta más rápida, escribime por WhatsApp.";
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

  // ----- Footer year -----
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
