/* =====================================================
   HOTEL BINAYAK & FAMILY HOME — script.js
   Vanilla JavaScript for all interactive features
   ===================================================== */

'use strict';

// ── DOM READY ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHamburger();
  initHeroParallax();
  initScrollReveal();
  initTestimonialSlider();
  initContactForm();
  initBackToTop();
  initFooterYear();
  initNavActiveLinks();
  initHeroImgLoad();
  initRoomModals();
});

// ── 1. SECTION-AWARE NAVBAR ───────────────────────────────
function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const pill     = document.getElementById('nav-section-pill');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!navbar) return;

  // Map each section id to a display label
  const SECTION_LABELS = {
    home:    'Home',
    about:   'About Us',
    rooms:   'Rooms',
    reviews: 'Reviews',
    contact: 'Contact',
  };

  let currentSection = 'home';

  const sections = Array.from(
    document.querySelectorAll('main > section[id]')
  );

  const updateNavbar = (sectionId) => {
    if (sectionId === currentSection) return;
    currentSection = sectionId;

    // Apply section theme
    navbar.setAttribute('data-section', sectionId);

    // Update the pill label with a tiny flip animation
    if (pill) {
      pill.style.opacity = '0';
      pill.style.transform = 'translateY(-6px)';
      setTimeout(() => {
        pill.textContent = SECTION_LABELS[sectionId] || sectionId;
        pill.style.opacity = '';
        pill.style.transform = '';
      }, 180);
    }

    // Sync active nav link
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`);
    });
  };

  // IntersectionObserver: fire when each section crosses 30% visibility
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      // Pick the entry with greatest intersectionRatio that is intersecting
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        updateNavbar(visible[0].target.id);
      }
    }, {
      threshold: [0.20, 0.50],
      rootMargin: '-60px 0px -20% 0px',
    });

    sections.forEach(sec => io.observe(sec));
  } else {
    // Fallback: scroll-position based
    const onScroll = () => {
      const scrollMid = window.scrollY + window.innerHeight / 2;
      let active = sections[0];
      for (const sec of sections) {
        if (sec.offsetTop <= scrollMid) active = sec;
      }
      if (active) updateNavbar(active.id);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Set initial state
  updateNavbar('home');
}

// ── 2. HAMBURGER MOBILE MENU ──────────────────────────
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
}

// ── 3. HERO IMAGE LOAD TRANSITION ────────────────────
function initHeroImgLoad() {
  const heroImg = document.querySelector('.hero-img');
  if (!heroImg) return;

  if (heroImg.complete) {
    heroImg.classList.add('loaded');
  } else {
    heroImg.addEventListener('load', () => heroImg.classList.add('loaded'));
  }
}

// ── 4. HERO PARALLAX ─────────────────────────────────
function initHeroParallax() {
  const heroBg = document.getElementById('hero-bg');
  if (!heroBg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const speed = 0.35;
        heroBg.style.transform = `translateY(${scrollY * speed}px)`;
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

// ── 5. SCROLL REVEAL ANIMATION ────────────────────────
function initScrollReveal() {
  // Add data-reveal to animatable elements
  const targets = [
    '.about-content > *',
    '.about-images',
    '.strip-item',
    '.room-card',
    '.review-card',
    '.contact-form-wrap',
    '.contact-info-wrap',
    '.section-header',
  ].join(', ');

  document.querySelectorAll(targets).forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    // Stagger siblings inside the same grid
    const siblings = Array.from(el.parentElement?.children || []);
    const idx = siblings.indexOf(el);
    el.style.transitionDelay = `${idx * 80}ms`;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
  } else {
    // Fallback: reveal all immediately
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('revealed'));
  }
}

// ── 6. TESTIMONIAL SLIDER ─────────────────────────────
function initTestimonialSlider() {
  const track   = document.getElementById('slider-track');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const dots    = document.querySelectorAll('#slider-dots .dot');
  if (!track || !prevBtn || !nextBtn) return;

  const slides = track.querySelectorAll('.review-card');
  const total  = slides.length;
  let current  = 0;
  let autoTimer = null;

  const goTo = (index) => {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;

    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    // Update slide aria visibility
    slides.forEach((slide, i) => {
      slide.setAttribute('aria-hidden', String(i !== current));
    });
  };

  // Auto-play
  const startAuto = () => {
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  };

  const stopAuto = () => clearInterval(autoTimer);

  prevBtn.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
  });

  // Touch / swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 50) {
      stopAuto();
      goTo(delta < 0 ? current + 1 : current - 1);
      startAuto();
    }
  }, { passive: true });

  // Keyboard navigation
  track.parentElement.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { stopAuto(); goTo(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { stopAuto(); goTo(current + 1); startAuto(); }
  });

  // Pause on hover
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);

  // Init
  goTo(0);
  startAuto();
}

// ── 7. CONTACT FORM (Formspree) ───────────────────────
function initContactForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  if (!form || !success) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name  = document.getElementById('guest-name');
    const email = document.getElementById('guest-email');

    // Validation
    let valid = true;
    if (!name.value.trim()) { highlightError(name); valid = false; } else { clearError(name); }
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      highlightError(email); valid = false;
    } else { clearError(email); }
    if (!valid) return;

    const btn = form.querySelector('.btn-submit');
    btn.innerHTML = '<span>Sending…</span>';
    btn.disabled = true;

    // Check if Formspree ID has been set
    const action = form.getAttribute('action') || '';
    if (action.includes('YOUR_FORMSPREE_ID')) {
      // Formspree not yet configured — show a helpful dev notice
      setTimeout(() => {
        btn.innerHTML = '<span>Send Enquiry</span><span class="btn-icon" aria-hidden="true">→</span>';
        btn.disabled = false;
        success.removeAttribute('hidden');
        success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => success.setAttribute('hidden', ''), 8000);
      }, 600);
      return;
    }

    try {
      const data = new FormData(form);
      const res  = await fetch(action, {
        method:  'POST',
        body:    data,
        headers: { 'Accept': 'application/json' },
      });

      if (res.ok) {
        form.reset();
        success.removeAttribute('hidden');
        success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => success.setAttribute('hidden', ''), 9000);
      } else {
        const json = await res.json().catch(() => ({}));
        const msg  = json.errors ? json.errors.map(e => e.message).join(', ') : 'Submission failed. Please try WhatsApp or call us directly.';
        alert(msg);
      }
    } catch (_) {
      alert('Network error. Please check your connection and try again, or reach us on WhatsApp.');
    } finally {
      btn.innerHTML = '<span>Send Enquiry</span><span class="btn-icon" aria-hidden="true">→</span>';
      btn.disabled = false;
    }
  });
}

function highlightError(input) {
  input.style.borderColor = '#b35a3a';
  input.style.boxShadow = '0 0 0 3px rgba(179,90,58,0.15)';
}

function clearError(input) {
  input.style.borderColor = '';
  input.style.boxShadow = '';
}

// ── 8. BACK TO TOP ────────────────────────────────────
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ── 9. FOOTER YEAR ────────────────────────────────────
function initFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

// ── 10. ACTIVE NAV LINK ON SCROLL ────────────────────────
function initNavActiveLinks() {
  // Handled inside initNavbar() — no-op here to preserve call site
}

// ── 11. ROOM DETAIL MODALS ────────────────────────────
function initRoomModals() {
  const modals = document.querySelectorAll('.room-modal');
  if (!modals.length) return;

  // Open modal
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-modal');
      const modal = document.getElementById(targetId);
      if (!modal) return;
      openModal(modal);
    });
  });

  // Close triggers inside modals (backdrop click, close button, book button)
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target.hasAttribute('data-close-modal') || e.target.closest('[data-close-modal]')) {
        closeModal(modal);
      }
    });
  });

  // Escape key closes the open modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = document.querySelector('.room-modal:not([hidden])');
      if (open) closeModal(open);
    }
  });

  function openModal(modal) {
    // Close any already-open modal first
    document.querySelectorAll('.room-modal:not([hidden])').forEach(m => closeModal(m, true));

    modal.removeAttribute('hidden');
    modal.classList.add('modal-opening');
    document.body.style.overflow = 'hidden';

    // Move focus to panel
    const panel = modal.querySelector('.modal-panel');
    if (panel) {
      panel.setAttribute('tabindex', '-1');
      panel.focus({ preventScroll: true });
    }

    // Clean animation class after it plays
    setTimeout(() => modal.classList.remove('modal-opening'), 400);
  }

  function closeModal(modal, instant = false) {
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }
}
