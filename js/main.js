(function () {
  "use strict";

  var HEADER_SCROLL_THRESHOLD = 28;
  var REVEAL_ROOT_MARGIN = "0px 0px -10% 0px";
  var REVEAL_THRESHOLD = 0.12;

  var header = document.getElementById("header");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  var overlay = document.getElementById("overlay");
  var contactForm = document.getElementById("contact-form");
  var formStatus = document.getElementById("form-status");
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var visualParallaxEls = Array.prototype.slice.call(document.querySelectorAll(".service-card__visual"));
  var ticking = false;

  document.body.classList.add("is-ready");

  function setNavOpen(open) {
    if (!menuToggle || !mobileNav) return;

    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    mobileNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);

    if (overlay) {
      if (open) {
        overlay.removeAttribute("hidden");
      } else {
        overlay.setAttribute("hidden", "");
      }
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false);
      });
    });
  }

  if (overlay) {
    overlay.addEventListener("click", function () {
      setNavOpen(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setNavOpen(false);
    }
  });

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > HEADER_SCROLL_THRESHOLD);
  }

  function updateParallax() {
    var viewportHeight = window.innerHeight || 1;

    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var factor = parseFloat(el.getAttribute("data-parallax")) || 0;
      var distanceFromCenter = rect.top + rect.height / 2 - viewportHeight / 2;
      var shift = distanceFromCenter * factor * -0.18;
      el.style.setProperty("--parallax-shift", shift.toFixed(2) + "px");
    });

    visualParallaxEls.forEach(function (el, index) {
      var rect = el.getBoundingClientRect();
      var speed = index % 2 === 0 ? 0.045 : 0.03;
      var offset = (rect.top - viewportHeight * 0.5) * speed * -1;
      el.style.setProperty("--parallax-shift", offset.toFixed(2) + "px");
    });
  }

  function requestTick() {
    if (ticking) return;
    ticking = true;

    window.requestAnimationFrame(function () {
      updateHeader();
      updateParallax();
      ticking = false;
    });
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);
  requestTick();

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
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
      {
        rootMargin: REVEAL_ROOT_MARGIN,
        threshold: REVEAL_THRESHOLD
      }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  initReveal();

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!formStatus) return;

      formStatus.textContent =
        "To wersja demonstracyjna. Po wyborze konkretnego warsztatu podpinamy prawdziwy numer, mapę i endpoint formularza.";
    });
  }
})();
