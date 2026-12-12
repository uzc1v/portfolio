/* ==========================================================================
   ALIY — Interactive Engine
   Cinematic Intro, Theme Toggle, Navigation, Reveal, Lightbox, Contact
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const introScreen = document.getElementById("intro-screen");
  const introProgressBar = document.getElementById("introProgressBar");
  const enterSiteBtn = document.getElementById("enterSiteBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const themeToggle = document.getElementById("themeToggle");

  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
  const desktopNavLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  let introTimer = null;
  let progressInterval = null;
  let introDismissed = false;

  /* ------------------------------------------------------------------------
     0. THEME TOGGLE
     ------------------------------------------------------------------------ */
  const storedTheme = localStorage.getItem("aliy-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("aliy-theme", theme);
  }

  // Initial theme
  if (storedTheme) {
    applyTheme(storedTheme);
  } else if (prefersDark) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     1. CINEMATIC INTRO SEQUENCE (preserved)
     ------------------------------------------------------------------------ */
  function dismissIntro() {
    if (introDismissed) return;
    introDismissed = true;

    clearTimeout(introTimer);
    clearInterval(progressInterval);

    if (introProgressBar) {
      introProgressBar.style.width = "100%";
    }

    introScreen.classList.add("is-hidden");
    body.classList.remove("intro-locked");
    body.classList.add("site-ready");
  }

  function startIntroSequence() {
    introDismissed = false;
    clearTimeout(introTimer);
    clearInterval(progressInterval);

    body.classList.add("intro-locked");
    body.classList.remove("site-ready");
    introScreen.classList.remove("is-hidden");

    const ring = introScreen.querySelector(".ring-progress");
    if (ring) {
      ring.style.animation = "none";
      void ring.offsetWidth;
      ring.style.animation = "";
    }

    let progress = 0;
    if (introProgressBar) {
      introProgressBar.style.width = "0%";
    }

    const totalDuration = 2600;
    const stepMs = 40;
    const increment = 100 / (totalDuration / stepMs);

    progressInterval = setInterval(() => {
      progress = Math.min(100, progress + increment);
      if (introProgressBar) {
        introProgressBar.style.width = `${progress}%`;
      }
      if (progress >= 100) {
        clearInterval(progressInterval);
      }
    }, stepMs);

    introTimer = setTimeout(dismissIntro, totalDuration + 250);
  }

  startIntroSequence();

  if (enterSiteBtn) {
    enterSiteBtn.addEventListener("click", dismissIntro);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
      startIntroSequence();
    });
  }

  /* ------------------------------------------------------------------------
     2. NAVBAR SCROLL STATE & MOBILE MENU
     ------------------------------------------------------------------------ */
  function handleHeaderScroll() {
    if (window.scrollY > 28) {
      siteHeader.classList.add("scrolled");
    } else {
      siteHeader.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  function openMobileMenu() {
    menuToggle.classList.add("is-active");
    menuToggle.setAttribute("aria-expanded", "true");
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
  }

  function closeMobileMenu() {
    menuToggle.classList.remove("is-active");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    if (!document.getElementById("lightboxModal").classList.contains("is-open")) {
      body.classList.remove("modal-open");
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.contains("is-open");
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  /* ------------------------------------------------------------------------
     3. ACTIVE NAV LINK HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          desktopNavLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("data-section") === id);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => navObserver.observe(section));

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -60px 0px", threshold: 0.1 }
  );

  document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
    revealObserver.observe(el);
  });

  /* ------------------------------------------------------------------------
     5. LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const fotoTriggers = document.querySelectorAll(".foto-trigger");

  let currentIndex = 0;
  const galleryItems = Array.from(fotoTriggers).map((btn) => ({
    src: btn.dataset.src,
    title: btn.dataset.title,
    caption: btn.dataset.caption,
    alt: btn.querySelector("img")?.alt || "",
  }));

  function openLightbox(index) {
    if (!galleryItems.length) return;
    currentIndex = index;
    updateLightbox();
    lightboxModal.classList.add("is-open");
    lightboxModal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
  }

  function closeLightbox() {
    lightboxModal.classList.remove("is-open");
    lightboxModal.setAttribute("aria-hidden", "true");
    if (!mobileMenu.classList.contains("is-open")) {
      body.classList.remove("modal-open");
    }
  }

  function updateLightbox() {
    const item = galleryItems[currentIndex];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.caption;
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightbox();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    updateLightbox();
  }

  fotoTriggers.forEach((btn, i) => {
    btn.addEventListener("click", () => openLightbox(i));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", showPrev);
  if (lightboxNext) lightboxNext.addEventListener("click", showNext);

  document.addEventListener("keydown", (e) => {
    if (!lightboxModal.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPrev();
    if (e.key === "ArrowRight") showNext();
  });

  /* ------------------------------------------------------------------------
     6. CONTACT FORM (demo mode — no fake success)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      if (!name || !email || !message) {
        formFeedback.textContent = "Iltimos, barcha maydonlarni to'ldiring.";
        return;
      }

      // Demo mode — clearly state no backend
      formFeedback.textContent =
        "Demo rejim: xabar yuborilmadi. Instagram yoki GitHub orqali bog'laning.";
      contactForm.reset();

      setTimeout(() => {
        formFeedback.textContent = "";
      }, 6000);
    });
  }
});
