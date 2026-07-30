(function () {
  "use strict";

  /* ============================================
     Code Rain Background
     ============================================ */

  const canvas = document.getElementById("code-rain");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const chars =
      "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン{}[]<>/\\|;:const let var fn async await return import export class interface type";
    const charArray = chars.split("");
    let columns = [];
    let fontSize = 14;
    let animationId = null;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const colCount = Math.floor(canvas.width / fontSize);
      columns = Array.from({ length: colCount }, () =>
        Math.floor(Math.random() * (canvas.height / fontSize))
      );
    }

    function drawRain() {
      ctx.fillStyle = "rgba(6, 6, 11, 0.08)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = fontSize + "px monospace";

      for (let i = 0; i < columns.length; i++) {
        const char = charArray[Math.floor(Math.random() * charArray.length)];
        const x = i * fontSize;
        const y = columns[i] * fontSize;

        const brightness = Math.random();
        if (brightness > 0.95) {
          ctx.fillStyle = "#22d3ee";
        } else if (brightness > 0.85) {
          ctx.fillStyle = "#a78bfa";
        } else {
          ctx.fillStyle = "rgba(139, 92, 246, 0.35)";
        }

        ctx.fillText(char, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          columns[i] = 0;
        }
        columns[i]++;
      }

      animationId = requestAnimationFrame(drawRain);
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReducedMotion) {
      resizeCanvas();
      drawRain();
      window.addEventListener("resize", resizeCanvas);
    }
  }

  /* ============================================
     Scroll-triggered Reveal Animations
     ============================================ */

  const revealElements = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* ============================================
     Skill Progress Bars
     ============================================ */

  const skillElements = document.querySelectorAll(".skill");
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const skill = entry.target;
          const level = skill.dataset.level;
          skill.querySelector(".skill__fill").style.setProperty(
            "--level",
            level + "%"
          );
          skill.classList.add("animated");
          skillObserver.unobserve(skill);
        }
      });
    },
    { threshold: 0.3 }
  );

  skillElements.forEach((el) => skillObserver.observe(el));

  /* ============================================
     Typing Effect (Hero)
     ============================================ */

  const typingEl = document.querySelector(".typing-text");
  if (typingEl) {
    const roles = typingEl.dataset.roles.split(",");
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function typeRole() {
      const current = roles[roleIndex];

      if (!isDeleting) {
        typingEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 80;

        if (charIndex === current.length) {
          isDeleting = true;
          typeSpeed = 2000;
        }
      } else {
        typingEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 40;

        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          typeSpeed = 500;
        }
      }

      setTimeout(typeRole, typeSpeed);
    }

    typeRole();
  }

  /* ============================================
     Sticky Header
     ============================================ */

  const header = document.querySelector(".site-header");
  const navLinks = document.querySelectorAll(".nav__links a");
  const navToggle = document.querySelector(".nav__toggle");
  const navMenu = document.querySelector(".nav__links");
  const sections = document.querySelectorAll("section[id]");

  function onScroll() {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }

    let current = "";
    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + current) {
        link.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============================================
     Scroll to Top (Home, Logo, Top)
     ============================================ */

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (history.replaceState) {
      history.replaceState(null, "", "#top");
    }
  }

  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTop();

      if (navMenu && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ============================================
     Mobile Navigation
     ============================================ */

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ============================================
     Contact Form Validation & Submit
     ============================================ */

  const form = document.getElementById("contact-form");
  if (form) {
    const successMsg = document.getElementById("form-success");

    function showError(field, message) {
      const group = field.closest(".form__group");
      group.classList.add("has-error");
      group.querySelector(".form__error").textContent = message;
    }

    function clearErrors() {
      form.querySelectorAll(".form__group").forEach((group) => {
        group.classList.remove("has-error");
        group.querySelector(".form__error").textContent = "";
      });
    }

    function validateEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearErrors();
      successMsg.hidden = true;

      const name = form.querySelector("#name");
      const email = form.querySelector("#email");
      const subject = form.querySelector("#subject");
      const message = form.querySelector("#message");
      let valid = true;

      if (!name.value.trim()) {
        showError(name, "Please enter your name.");
        valid = false;
      }

      if (!email.value.trim()) {
        showError(email, "Please enter your email.");
        valid = false;
      } else if (!validateEmail(email.value.trim())) {
        showError(email, "Please enter a valid email address.");
        valid = false;
      }

      if (!subject.value) {
        showError(subject, "Please select a subject.");
        valid = false;
      }

      if (!message.value.trim()) {
        showError(message, "Please enter a message.");
        valid = false;
      } else if (message.value.trim().length < 10) {
        showError(message, "Message must be at least 10 characters.");
        valid = false;
      }

      if (!valid) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn__text");
      const btnLoader = submitBtn.querySelector(".btn__loader");

      submitBtn.disabled = true;
      btnText.hidden = true;
      btnLoader.hidden = false;

      setTimeout(() => {
        submitBtn.disabled = false;
        btnText.hidden = false;
        btnLoader.hidden = true;
        successMsg.hidden = false;
        form.reset();

        successMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 1500);
    });

    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("input", () => {
        const group = field.closest(".form__group");
        if (group.classList.contains("has-error")) {
          group.classList.remove("has-error");
          group.querySelector(".form__error").textContent = "";
        }
      });
    });
  }
})();
