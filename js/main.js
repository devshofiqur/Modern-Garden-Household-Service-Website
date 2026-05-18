/* ============================================================
   GreenNest – Main JavaScript
   ============================================================ */

$(function () {

  /* ── 1. i18n init ── */
  if (typeof window.initI18n === "function") window.initI18n();

  /* ── 2. Theme Toggle ── */
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = themeBtn ? themeBtn.querySelector(".theme-icon") : null;

  let currentTheme = localStorage.getItem("greennest_theme") || "light";
  applyTheme(currentTheme);

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("greennest_theme", theme);
    if (themeIcon) {
      themeIcon.textContent = theme === "dark" ? "🌙" : "☀️";
    }
    currentTheme = theme;
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }

  /* ── 3. Navbar Scroll Effect ── */
  const nav = document.getElementById("mainNav");
  function handleNavScroll() {
    if (window.scrollY > 60) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", handleNavScroll, { passive: true });
  handleNavScroll();

  /* ── 4. Active NavLink on scroll ── */
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");

  function highlightNav() {
    let current = "";
    sections.forEach(s => {
      const top = s.offsetTop - 90;
      if (window.scrollY >= top) current = s.id;
    });
    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + current) {
        link.classList.add("active");
      }
    });
  }
  window.addEventListener("scroll", highlightNav, { passive: true });

  /* ── 5. Smooth scroll for nav links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const target = this.getAttribute("href");
      if (target.length > 1 && document.querySelector(target)) {
        e.preventDefault();
        const el = document.querySelector(target);
        const offset = el.getBoundingClientRect().top + window.pageYOffset - 75;
        window.scrollTo({ top: offset, behavior: "smooth" });
        // Close mobile menu if open
        const navCollapse = document.getElementById("navbarMain");
        if (navCollapse.classList.contains("show")) {
          const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
          if (bsCollapse) bsCollapse.hide();
        }
      }
    });
  });

  /* ── 6. Service Tabs ── */
  document.querySelectorAll(".svc-tab").forEach(tab => {
    tab.addEventListener("click", function () {
      const tabId = this.getAttribute("data-tab");

      // Toggle active on tab buttons
      document.querySelectorAll(".svc-tab").forEach(t => t.classList.remove("active"));
      this.classList.add("active");

      // Switch pane
      document.querySelectorAll(".tab-content-pane").forEach(pane => {
        pane.classList.remove("active");
      });
      const target = document.getElementById("tab-" + tabId);
      if (target) {
        target.classList.add("active");
        // Trigger re-animation
        target.querySelectorAll("[data-aos]").forEach((el, i) => {
          el.classList.remove("aos-animated");
          setTimeout(() => el.classList.add("aos-animated"), i * 80);
        });
      }
    });
  });

  /* ── 7. Scroll-triggered animations (simple IntersectionObserver) ── */
  const observerOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("aos-animated");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll("[data-aos]").forEach(el => observer.observe(el));

  /* ── 8. Select2 Initialisation ── */
  if ($.fn.select2) {
    $("#serviceSelect").select2({
      placeholder: "Select one or more services...",
      closeOnSelect: false,
      allowClear: true,
      dropdownAutoWidth: true
    });
  }

  /* ── 9. Flatpickr Date Picker ── */
  if (typeof flatpickr !== "undefined") {
    flatpickr("#datePicker", {
      minDate: "today",
      dateFormat: "d F Y",
      disableMobile: false,
      allowInput: false
    });
  }

  /* ── 10. Account toggle ── */
  $("#createAccount").on("change", function () {
    if (this.checked) {
      $("#accountFields").slideDown(300);
    } else {
      $("#accountFields").slideUp(300);
    }
  });

  /* ── 11. Booking Form Submission ── */
  $("#bookingForm").on("submit", function (e) {
    e.preventDefault();

    const form = this;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      // Scroll to first invalid
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) {
        const top = firstInvalid.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top, behavior: "smooth" });
      }
      return;
    }

    // Check services selected
    const services = $("#serviceSelect").val();
    if (!services || services.length === 0) {
      showToast("Please select at least one service.", "warning");
      return;
    }

    // Check date and time
    const date = $("#datePicker").val();
    const time = $("#timeSelect").val();
    if (!date) {
      showToast("Please select a preferred date.", "warning");
      return;
    }
    if (!time) {
      showToast("Please select a preferred time.", "warning");
      return;
    }

    // Simulate submission
    const submitBtn = $("#submitBooking");
    submitBtn.prop("disabled", true);
    submitBtn.find(".submit-text").hide();
    submitBtn.find(".submit-loader").show();

    // Simulate API call
    setTimeout(() => {
      submitBtn.prop("disabled", false);
      submitBtn.find(".submit-loader").hide();
      submitBtn.find(".submit-text").show();
      form.classList.remove("was-validated");
      form.reset();
      $("#serviceSelect").val(null).trigger("change");

      // Show success modal
      const modal = new bootstrap.Modal(document.getElementById("successModal"));
      modal.show();
    }, 1800);
  });

  /* ── 12. Contact Form ── */
  $("#contactForm").on("submit", function (e) {
    e.preventDefault();
    const form = this;
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    showToast("Message sent! We'll be in touch soon.", "success");
    form.reset();
    form.classList.remove("was-validated");
  });

  /* ── 13. Login / Register Forms ── */
  $("#loginForm").on("submit", function (e) {
    e.preventDefault();
    showToast("Login functionality coming soon. Contact us to register!", "info");
  });
  $("#registerForm").on("submit", function (e) {
    e.preventDefault();
    showToast("Account creation coming soon!", "info");
  });

  /* ── 14. Back to Top ── */
  const backToTop = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) backToTop.classList.add("visible");
    else backToTop.classList.remove("visible");
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ── 15. Service Card "Book This" pre-selects in form ── */
  document.querySelectorAll(".btn-svc[href='#booking']").forEach(btn => {
    btn.addEventListener("click", function () {
      const card = this.closest(".service-card");
      if (card && $.fn.select2) {
        const svcValue = card.getAttribute("data-service");
        if (svcValue) {
          // Add to Select2 selection
          const existing = $("#serviceSelect").val() || [];
          if (!existing.includes(svcValue)) {
            existing.push(svcValue);
            $("#serviceSelect").val(existing).trigger("change");
          }
        }
      }
    });
  });

  /* ── 16. Toast Helper ── */
  function showToast(message, type = "success") {
    const toastEl = document.createElement("div");
    const colors = {
      success: "#2d6a4f",
      warning: "#b7802b",
      info: "#1e6f9f",
      error: "#c0392b"
    };
    toastEl.style.cssText = `
      position: fixed;
      top: 90px;
      right: 20px;
      z-index: 9999;
      background: ${colors[type] || colors.success};
      color: #fff;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      font-size: 0.9rem;
      font-weight: 500;
      max-width: 360px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
      transform: translateX(120%);
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;
    toastEl.textContent = message;
    document.body.appendChild(toastEl);

    setTimeout(() => { toastEl.style.transform = "translateX(0)"; }, 10);
    setTimeout(() => {
      toastEl.style.transform = "translateX(120%)";
      setTimeout(() => toastEl.remove(), 400);
    }, 3500);
  }

  /* ── 17. Lazy-load images for performance ── */
  if ("IntersectionObserver" in window) {
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
          }
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: "200px" });
    document.querySelectorAll("img[data-src]").forEach(img => imgObserver.observe(img));
  }

  /* ── 18. Counter animation for trust stats ── */
  function animateCounter(el, target, duration = 1500) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        el.textContent = target.toLocaleString() + (el.dataset.suffix || "");
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(start).toLocaleString() + (el.dataset.suffix || "");
      }
    }, 16);
  }

  /* Trigger counter when hero trust is visible */
  const heroSection = document.getElementById("home");
  if (heroSection) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Simple trust items are static text; animation already done via CSS
          counterObserver.disconnect();
        }
      });
    }, { threshold: 0.5 });
    counterObserver.observe(heroSection);
  }

  /* ── 19. Form validation visual feedback ── */
  document.querySelectorAll(".form-control").forEach(input => {
    input.addEventListener("blur", function () {
      if (this.required) {
        if (this.value.trim()) {
          this.style.borderColor = "var(--clr-primary-lt)";
        } else {
          this.style.borderColor = "#dc3545";
        }
      }
    });
    input.addEventListener("focus", function () {
      this.style.borderColor = "var(--clr-primary)";
    });
  });

  /* ── 20. Parallax subtle on hero ── */
  window.addEventListener("scroll", () => {
    const heroImg = document.querySelector(".hero-img");
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.08) translateY(${window.scrollY * 0.15}px)`;
    }
  }, { passive: true });

});