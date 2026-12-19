/* ==========================================================================
   ALOK — CINEMATIC COLOR GRADE INTERACTIONS
   ========================================================================== */
(function () {
  'use strict';

  const siteHeader = document.getElementById('siteHeader');
  const navPill = document.getElementById('navPill');
  const navLinksWrap = document.getElementById('navLinksWrap');
  const navIndicator = document.getElementById('navIndicator');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const scrollProgress = document.getElementById('scrollProgress');
  const glowWrap = document.getElementById('cinemaGlowWrap');
  const hudTimecode = document.getElementById('hudTimecode');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsWebP = (() => {
    try {
      return document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) {
      return true;
    }
  })();

  // ===== iOS-SAFE BODY SCROLL LOCK =====
  let lockedScrollY = 0;
  let scrollLockCount = 0;

  function lockBodyScroll() {
    if (scrollLockCount === 0) {
      lockedScrollY = window.scrollY || window.pageYOffset;
      document.body.style.top = `-${lockedScrollY}px`;
      document.body.classList.add('scroll-locked');
    }
    scrollLockCount++;
  }

  function unlockBodyScroll() {
    if (scrollLockCount <= 0) return;
    scrollLockCount--;
    if (scrollLockCount === 0) {
      document.body.classList.remove('scroll-locked');
      document.body.style.top = '';
      window.scrollTo(0, lockedScrollY);
    }
  }

  // ===== SCROLL PROGRESS HAIRLINE + HERO GLOW PARALLAX + NAV HIDE/SHOW =====
  let lastScrollY = window.scrollY || 0;
  let scrollRaf = null;

  function onScrollFrame() {
    scrollRaf = null;
    const y = Math.max(window.scrollY || 0, 0);

    // 1. Hairline scroll progress (GPU scaleX)
    if (scrollProgress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(y / docH, 1) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }

    // 2. Subtle ambient glow parallax near top of page
    if (glowWrap && !prefersReducedMotion) {
      const shift = Math.min(y * 0.08, 90);
      glowWrap.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }

    // 3. Floating pill navbar hide on scroll down, show on scroll up
    if (scrollLockCount === 0 && navPill && siteHeader) {
      navPill.classList.toggle('scrolled', y > 36);
      const delta = y - lastScrollY;
      if (y <= 90) {
        siteHeader.classList.remove('nav--hidden');
      } else if (delta > 8) {
        siteHeader.classList.add('nav--hidden');
      } else if (delta < -6) {
        siteHeader.classList.remove('nav--hidden');
      }
      lastScrollY = y;
    }
  }

  function scheduleScrollUpdate() {
    if (scrollRaf === null) scrollRaf = requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
  scheduleScrollUpdate();

  // ===== ACTIVE SECTION SLIDING PILL INDICATOR =====
  const desktopNavLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.nav-mobile-links a'));
  let activeNavLink = null;

  function moveNavIndicator(link) {
    if (!navIndicator || !navLinksWrap) return;
    if (!link) {
      navIndicator.classList.remove('is-ready');
      return;
    }
    const wrapRect = navLinksWrap.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.width === 0) return;
    const x = linkRect.left - wrapRect.left;
    navIndicator.style.width = `${linkRect.width.toFixed(1)}px`;
    navIndicator.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
    navIndicator.classList.add('is-ready');
  }

  function setActiveSection(id) {
    activeNavLink = null;
    desktopNavLinks.forEach(a => {
      const match = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('active', match);
      if (match) activeNavLink = a;
    });
    mobileNavLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
    });
    moveNavIndicator(activeNavLink);
  }

  function setupActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '-22% 0px -58% 0px'
    });

    sections.forEach(s => io.observe(s));
    window.addEventListener('resize', () => moveNavIndicator(activeNavLink), { passive: true });
  }

  // ===== MOBILE FULL-SCREEN MENU =====
  function openMobileNav() {
    if (!mobileNav || mobileNav.classList.contains('active')) return;
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('active');
    mobileNav.setAttribute('aria-hidden', 'false');
    if (siteHeader) siteHeader.classList.remove('nav--hidden');
    lockBodyScroll();
  }

  function closeMobileNav() {
    if (!mobileNav || !mobileNav.classList.contains('active')) return;
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('active');
    mobileNav.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
  }

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.contains('active') ? closeMobileNav() : openMobileNav();
    });
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
        closeMobileNav();
        hamburger.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileNav.classList.contains('active')) {
        closeMobileNav();
      }
    }, { passive: true });
  }

  // ===== LIVE-TICKING SMPTE TIMECODE (24FPS STUDIO HUD) =====
  function setupLiveTimecode() {
    if (!hudTimecode || prefersReducedMotion) return;

    const FPS = 24;
    // Start at 00:00:08:00 (nod to 8 years editing)
    let totalFrames = 8 * FPS;
    let timer = null;

    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function render() {
      const f = totalFrames % FPS;
      const totalSec = Math.floor(totalFrames / FPS);
      const s = totalSec % 60;
      const m = Math.floor(totalSec / 60) % 60;
      const h = Math.floor(totalSec / 3600) % 24;
      hudTimecode.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
    }

    function start() {
      if (timer) return;
      // Tick every 125ms (+3 frames @ 24fps) for smooth, ultra-low CPU timecode readout
      timer = setInterval(() => {
        totalFrames += 3;
        render();
      }, 125);
    }

    function stop() {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    }

    render();
    start();

    document.addEventListener('visibilitychange', () => {
      document.hidden ? stop() : start();
    });
  }

  // ===== EASED STAT COUNTERS =====
  function setupStatCounters() {
    const counters = document.querySelectorAll('.stat-counter');
    if (!counters.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      counters.forEach(c => { c.textContent = c.dataset.target || '0'; });
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const end = parseInt(el.dataset.target, 10) || 0;
        const duration = 1350;
        let start = null;
        let lastVal = -1;

        function tick(now) {
          if (!start) start = now;
          const p = Math.min((now - start) / duration, 1);
          const eased = p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
          const val = Math.round(eased * end);
          if (val !== lastVal) {
            lastVal = val;
            el.textContent = String(val);
          }
          if (p < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.35 });

    counters.forEach(c => io.observe(c));
  }

  // ===== SCROLL REVEAL (ONCE ONLY) =====
  function setupReveals() {
    const reveals = document.querySelectorAll('.reveal');
    const sketches = document.querySelectorAll('.sketch-card');
    const steps = document.querySelectorAll('.journey-step');
    const progressLine = document.getElementById('journeyProgressLine');
    const timeline = document.getElementById('journeyTimeline');

    sketches.forEach(card => {
      const img = card.querySelector('img');
      if (!img) return;
      const done = () => card.classList.add('is-loaded');
      if (img.complete && img.naturalWidth > 0) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('visible'));
      sketches.forEach(el => el.classList.add('visible'));
      steps.forEach(el => el.classList.add('visible'));
      if (progressLine) progressLine.style.transform = 'scaleY(1)';
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    reveals.forEach(el => io.observe(el));
    sketches.forEach(el => io.observe(el));

    if (timeline && steps.length) {
      let ran = false;
      const tio = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !ran) {
            ran = true;
            steps.forEach((step, i) => {
              setTimeout(() => {
                step.classList.add('visible');
                if (progressLine) {
                  const ratio = steps.length > 1 ? i / (steps.length - 1) : 1;
                  progressLine.style.transform = `scaleY(${ratio})`;
                }
              }, i * 190);
            });
            tio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      tio.observe(timeline);
    }
  }

  // ===== LIGHTBOX (BASELINE KEPT WORKING; ENHANCED IN PHASE 2) =====
  function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const stage = document.getElementById('lightboxStage');
    const wrap = document.getElementById('lightboxImgWrap');
    const lbImg = document.getElementById('lightboxImg');
    const closeBtn = document.getElementById('lightboxClose');
    const zoomBtn = document.getElementById('lightboxZoom');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    const counter = document.getElementById('lightboxCounter');
    const cards = Array.from(document.querySelectorAll('.sketch-card'));
    if (!lightbox || !cards.length) return;

    const items = cards.map(card => {
      const img = card.querySelector('img');
      const src = img
        ? (supportsWebP ? (img.dataset.fullWebp || img.dataset.fullJpg) : (img.dataset.fullJpg || img.dataset.fullWebp)) || img.getAttribute('src')
        : '';
      return { src, alt: img ? img.alt : 'Sketch' };
    });

    let index = 0;
    let trigger = null;
    const preloaded = new Set();

    const fmt = (n) => (n < 10 ? '0' + n : String(n));

    function preload(idx) {
      [(idx - 1 + items.length) % items.length, (idx + 1) % items.length].forEach(i => {
        const u = items[i]?.src;
        if (u && !preloaded.has(u)) {
          preloaded.add(u);
          const im = new Image();
          im.src = u;
        }
      });
    }

    function show(idx) {
      index = (idx + items.length) % items.length;
      lbImg.hidden = false;
      lbImg.src = items[index].src;
      lbImg.alt = items[index].alt;
      if (counter) counter.textContent = `${fmt(index + 1)} / ${fmt(items.length)}`;
      preload(index);
    }

    function open(idx, el) {
      trigger = el || document.activeElement;
      show(idx);
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      lockBodyScroll();
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (!lightbox.classList.contains('active')) return;
      lightbox.classList.remove('active', 'is-zoomed');
      lightbox.setAttribute('aria-hidden', 'true');
      if (wrap) wrap.style.transform = '';
      unlockBodyScroll();
      if (trigger?.focus) trigger.focus();
      setTimeout(() => {
        if (!lightbox.classList.contains('active')) {
          lbImg.removeAttribute('src');
          lbImg.hidden = true;
        }
      }, 280);
    }

    cards.forEach((c, i) => c.addEventListener('click', () => open(i, c)));
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', () => show(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => show(index + 1));
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => {
        const zoomed = lightbox.classList.toggle('is-zoomed');
        zoomBtn.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
        if (wrap) wrap.style.transform = zoomed ? 'scale(2)' : '';
      });
    }
    if (stage) {
      stage.addEventListener('click', (e) => {
        if (e.target === stage) close();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  // ===== DISMISSIBLE IN-APP BROWSER BANNER =====
  function setupInAppBanner() {
    const banner = document.getElementById('inAppBanner');
    if (!banner) return;
    const ua = navigator.userAgent || navigator.vendor || '';
    const isInApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|BytedanceWebview/i.test(ua);
    const dismissed = (() => {
      try { return sessionStorage.getItem('inapp_banner_dismissed') === '1'; } catch (e) { return false; }
    })();

    if (!isInApp || dismissed) {
      banner.remove();
      return;
    }

    banner.hidden = false;
    requestAnimationFrame(() => banner.classList.add('is-visible'));

    const openBtn = document.getElementById('inAppOpenBtn');
    const closeBtn = document.getElementById('inAppCloseBtn');
    const desc = document.getElementById('inAppBannerDesc');

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (/Android/i.test(ua)) {
          const clean = window.location.href.replace(/^https?:\/\//, '');
          window.location.href = `intent://${clean}#Intent;scheme=https;action=android.intent.action.VIEW;end`;
          setTimeout(() => {
            if (desc) desc.textContent = 'Tap ⋮ (top right) → Open in browser.';
          }, 700);
        } else if (desc) {
          desc.textContent = 'Tap ••• or the Safari icon to open in your browser.';
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        banner.classList.remove('is-visible');
        try { sessionStorage.setItem('inapp_banner_dismissed', '1'); } catch (e) {}
        setTimeout(() => { banner.hidden = true; }, 350);
      });
    }
  }

  // ===== INIT =====
  setupActiveNav();
  setupLiveTimecode();
  setupStatCounters();
  setupReveals();
  setupLightbox();
  setupInAppBanner();
})();
