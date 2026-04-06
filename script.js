/**
 * DALILA BELLORIN – Cabelos & Penteados
 * script.js – Interactions, animations and UX
 */

'use strict';

/* =====================================================
   UTILITY HELPERS
===================================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =====================================================
   NAVBAR – SCROLL BEHAVIOUR & ACTIVE LINK
===================================================== */
(function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');
  const links     = $$('.nav-link');

  // Scroll-based classes
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Active section highlighting via IntersectionObserver
  const sections = $$('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const activeLink = $(`a[href="#${entry.target.id}"]`, navbar);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(sec => observer.observe(sec));
})();

/* =====================================================
   REVEAL ON SCROLL (Intersection Observer)
===================================================== */
(function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger delay for grouped elements
        const siblings = $$('.reveal', entry.target.parentElement);
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${Math.min(idx * 0.08, 0.4)}s`;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
})();

/* =====================================================
   COUNTER ANIMATION (Hero stats)
===================================================== */
(function initCounters() {
  const counters = $$('[data-target]');
  if (!counters.length) return;

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    function update(ts) {
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out function
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* =====================================================
   GALLERY FILTER
===================================================== */
(function initGalleryFilter() {
  const filterBtns = $$('.filter-btn');
  const items      = $$('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Active state
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      items.forEach(item => {
        if (filter === 'all' || item.dataset.cat === filter) {
          item.classList.remove('hidden');
          // Re-trigger reveal
          item.style.opacity = '0';
          item.style.transform = 'scale(.95)';
          setTimeout(() => {
            item.style.transition = 'opacity .4s ease, transform .4s ease';
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 20);
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
})();

/* =====================================================
   LIGHTBOX
===================================================== */
(function initLightbox() {
  const lightbox  = $('#lightbox');
  const lbClose   = $('#lbClose');
  const lbPrev    = $('#lbPrev');
  const lbNext    = $('#lbNext');
  const lbImg     = $('#lbImg');
  const lbCaption = $('#lbCaption');
  const items     = $$('.gallery-item');
  let current     = 0;

  function openLightbox(idx) {
    current = idx;
    const img = $('img', items[idx]);
    const cap = $('.gallery-overlay span', items[idx]);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = cap ? cap.textContent : '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showPrev() {
    const visibleItems = items.filter(i => !i.classList.contains('hidden'));
    const currVisible  = visibleItems.findIndex(i => i === items[current]);
    const prevIdx      = (currVisible - 1 + visibleItems.length) % visibleItems.length;
    const realIdx      = items.indexOf(visibleItems[prevIdx]);
    openLightbox(realIdx);
  }

  function showNext() {
    const visibleItems = items.filter(i => !i.classList.contains('hidden'));
    const currVisible  = visibleItems.findIndex(i => i === items[current]);
    const nextIdx      = (currVisible + 1) % visibleItems.length;
    const realIdx      = items.indexOf(visibleItems[nextIdx]);
    openLightbox(realIdx);
  }

  // Open on click
  items.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  lbPrev.addEventListener('click', e => { e.stopPropagation(); showPrev(); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); showNext(); });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   showPrev();
    if (e.key === 'ArrowRight')  showNext();
  });

  // Touch swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; });
  lightbox.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) { diff > 0 ? showNext() : showPrev(); }
  });
})();

/* =====================================================
   TESTIMONIALS CAROUSEL
===================================================== */
(function initTestimonials() {
  const track = $('#testimonialsTrack');
  const dotsWrap = $('#testimonialDots');
  if (!track || !dotsWrap) return;

  const cards    = $$('.testimonial-card', track);
  let current    = 0;
  let perView    = getPerView();
  let total      = Math.ceil(cards.length / perView);
  let autoTimer  = null;

  function getPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768)  return 2;
    return 1;
  }

  // Build dots
  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', `Ir para slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(idx) {
    current = (idx + total) % total;
    const cardW    = cards[0].offsetWidth + parseFloat(getComputedStyle(track).gap || '24');
    const offset   = current * perView * cardW;
    track.style.transform = `translateX(-${offset}px)`;

    $$('.dot', dotsWrap).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }
  function stopAuto()  { clearInterval(autoTimer); }

  // Touch swipe on track
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; stopAuto(); });
  track.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) diff > 0 ? goTo(current + 1) : goTo(current - 1);
    startAuto();
  });
  track.parentElement.addEventListener('mouseenter', stopAuto);
  track.parentElement.addEventListener('mouseleave', startAuto);

  // Resize handler
  window.addEventListener('resize', () => {
    const newPV = getPerView();
    if (newPV !== perView) {
      perView = newPV;
      total   = Math.ceil(cards.length / perView);
      current = 0;
      buildDots();
      goTo(0);
    }
  });

  buildDots();
  startAuto();
})();

/* =====================================================
   BACK TO TOP BUTTON
===================================================== */
(function initBackTop() {
  const btn = $('#backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =====================================================
   FOOTER YEAR
===================================================== */
(function setYear() {
  const el = $('#footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* =====================================================
   SMOOTH ANCHOR SCROLL (offset for fixed navbar)
===================================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href').slice(1);
    const target   = document.getElementById(targetId);
    if (!target) return;
    e.preventDefault();

    const navH   = document.getElementById('navbar').offsetHeight;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH - 12;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* =====================================================
   PARALLAX HERO (subtle)
===================================================== */
(function initParallax() {
  const heroBg = $('.hero-bg');
  if (!heroBg) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        heroBg.style.transform = `scale(1.1) translateY(${scrolled * 0.2}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* =====================================================
   WHATSAPP FLOAT – pulse animation
===================================================== */
(function initWppFloat() {
  const btn = $('#whatsappFloat');
  if (!btn) return;

  // Add pulse ring effect
  const style = document.createElement('style');
  style.textContent = `
    @keyframes wppPulse {
      0%   { box-shadow: 0 0 0 0 rgba(37,211,102,.5); }
      70%  { box-shadow: 0 0 0 14px rgba(37,211,102,0); }
      100% { box-shadow: 0 0 0 0 rgba(37,211,102,0); }
    }
    .whatsapp-float { animation: wppPulse 2.5s infinite; }
    .whatsapp-float:hover { animation: none; }
  `;
  document.head.appendChild(style);
})();

/* =====================================================
   SERVICE CARDS – tilt on hover (desktop)
===================================================== */
(function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch

  const cards = $$('.service-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r    = card.getBoundingClientRect();
      const x    = e.clientX - r.left - r.width  / 2;
      const y    = e.clientY - r.top  - r.height / 2;
      const tiltX = -(y / (r.height / 2)) * 5;
      const tiltY =  (x / (r.width  / 2)) * 5;
      card.style.transform = `translateY(-6px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform .4s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
})();

/* =====================================================
   GALLERY ITEMS – staggered load animation
===================================================== */
(function galleryStagger() {
  const items = $$('.gallery-item');
  items.forEach((item, i) => {
    item.style.transitionDelay = `${(i % 3) * 0.08}s`;
  });
})();
