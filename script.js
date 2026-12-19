/* ==========================================================================
   ALOK — CINEMATIC COLOR GRADE INTERACTIONS (Phase 1 + Phase 2)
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

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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

  // ===== NLE SCROLL PLAYHEAD (HORIZONTAL ON DESKTOP, VERTICAL ON MOBILE) =====
  const nlePanel = document.getElementById('nlePanel');
  const nleViewport = document.getElementById('nleViewport');
  const nleRailFill = document.getElementById('nleRailFill');
  const nlePlayhead = document.getElementById('nlePlayhead');
  const nleClips = Array.from(document.querySelectorAll('.nle-clip'));

  function updateNlePlayhead() {
    if (!nlePanel || !nleViewport || !nleClips.length) return;

    if (prefersReducedMotion) {
      nleClips.forEach(c => c.classList.add('is-active'));
      if (nleRailFill) nleRailFill.style.transform = 'scale(1)';
      return;
    }

    const rect = nlePanel.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progress 0 when panel enters lower viewport -> 1 when centered/past
    const start = vh * 0.85;
    const end = vh * 0.22;
    const raw = (start - rect.top) / Math.max(start - end + rect.height * 0.35, 1);
    const progress = Math.max(0, Math.min(1, raw));

    const isVertical = window.innerWidth <= 768;
    const rail = nleViewport.querySelector('.nle-rail');
    if (rail && nleRailFill && nlePlayhead) {
      if (isVertical) {
        const travel = rail.offsetHeight;
        nleRailFill.style.transform = `scaleY(${progress.toFixed(4)})`;
        nlePlayhead.style.transform = `translate3d(0, ${(progress * travel).toFixed(1)}px, 0)`;
      } else {
        const travel = rail.offsetWidth;
        nleRailFill.style.transform = `scaleX(${progress.toFixed(4)})`;
        nlePlayhead.style.transform = `translate3d(${(progress * travel).toFixed(1)}px, 0, 0)`;
      }
    }

    const count = nleClips.length;
    nleClips.forEach((clip, idx) => {
      const threshold = count > 1 ? (idx / (count - 1)) * 0.88 : 0;
      if (progress >= threshold) clip.classList.add('is-active');
    });
  }

  // ===== SCROLL PROGRESS HAIRLINE + GLOW PARALLAX + NAV HIDE/SHOW + NLE PLAYHEAD =====
  let lastScrollY = window.scrollY || 0;
  let scrollRaf = null;

  function onScrollFrame() {
    scrollRaf = null;
    const y = Math.max(window.scrollY || 0, 0);

    if (scrollProgress) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(y / docH, 1) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }

    if (glowWrap && !prefersReducedMotion) {
      const shift = Math.min(y * 0.08, 90);
      glowWrap.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }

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

    updateNlePlayhead();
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
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { threshold: 0.15, rootMargin: '-22% 0px -58% 0px' });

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
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileNav));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
        closeMobileNav();
        hamburger.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileNav.classList.contains('active')) closeMobileNav();
    }, { passive: true });
  }

  // ===== LIVE-TICKING SMPTE TIMECODE (24FPS) =====
  function setupLiveTimecode() {
    if (!hudTimecode || prefersReducedMotion) return;
    const FPS = 24;
    let totalFrames = 8 * FPS;
    let timer = null;
    const pad = (n) => (n < 10 ? '0' + n : String(n));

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
      timer = setInterval(() => { totalFrames += 3; render(); }, 125);
    }
    function stop() {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    }

    render();
    start();
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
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

  // ===== SCROLL REVEAL & SKETCH BLUR-UP =====
  function setupReveals() {
    const reveals = document.querySelectorAll('.reveal');
    const sketches = document.querySelectorAll('.sketch-card');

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
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });

    reveals.forEach(el => io.observe(el));

    const cols = window.innerWidth <= 768 ? 2 : (window.innerWidth <= 1024 ? 3 : 4);
    const sio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const idx = parseInt(entry.target.dataset.index, 10) || 0;
        setTimeout(() => entry.target.classList.add('visible'), (idx % cols) * 55);
        sio.unobserve(entry.target);
      });
    }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });

    sketches.forEach(el => sio.observe(el));
  }

  // ===== FULL LIGHTBOX (FLIP FROM THUMB, SWIPE, PINCH/DOUBLE-TAP ZOOM, FOCUS TRAP, PRELOAD) =====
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
      return { src, alt: img ? img.alt : 'Sketch', card };
    });

    let index = 0;
    let trigger = null;
    let zoomScale = 1;
    let panX = 0;
    let panY = 0;
    const preloaded = new Set();
    const fmt = (n) => (n < 10 ? '0' + n : String(n));

    function applyTransform(instant) {
      if (!wrap) return;
      wrap.classList.toggle('is-dragging', Boolean(instant));
      wrap.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`;
      const zoomed = zoomScale > 1.03;
      lightbox.classList.toggle('is-zoomed', zoomed);
      if (zoomBtn) zoomBtn.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
    }

    function clampPan(x, y, scale) {
      if (scale <= 1 || !lbImg) return { x: 0, y: 0 };
      const maxX = (lbImg.offsetWidth * (scale - 1)) / 2 + 24;
      const maxY = (lbImg.offsetHeight * (scale - 1)) / 2 + 24;
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y))
      };
    }

    function resetZoom(instant) {
      zoomScale = 1;
      panX = 0;
      panY = 0;
      applyTransform(instant);
    }

    function toggleZoom(clientX, clientY) {
      if (zoomScale > 1.05) {
        resetZoom(false);
        return;
      }
      const targetScale = 2.25;
      if (clientX !== undefined && clientY !== undefined && stage) {
        const rect = stage.getBoundingClientRect();
        const ox = (rect.left + rect.width / 2 - clientX) * (targetScale - 1) * 0.65;
        const oy = (rect.top + rect.height / 2 - clientY) * (targetScale - 1) * 0.65;
        const c = clampPan(ox, oy, targetScale);
        panX = c.x;
        panY = c.y;
      }
      zoomScale = targetScale;
      applyTransform(false);
    }

    function preload(idx) {
      [(idx - 1 + items.length) % items.length, (idx + 1) % items.length].forEach(i => {
        const u = items[i]?.src;
        if (u && !preloaded.has(u)) {
          preloaded.add(u);
          const im = new Image();
          im.decoding = 'async';
          im.src = u;
        }
      });
    }

    function setSlide(idx) {
      index = (idx + items.length) % items.length;
      lbImg.hidden = false;
      lbImg.src = items[index].src;
      lbImg.alt = items[index].alt;
      if (counter) counter.textContent = `${fmt(index + 1)} / ${fmt(items.length)}`;
      preload(index);
    }

    function navigate(dir) {
      if (items.length < 2) return;
      resetZoom(true);
      wrap.classList.add('is-switching');
      setTimeout(() => {
        setSlide(index + dir);
        wrap.classList.remove('is-dragging', 'is-switching');
        wrap.style.transform = '';
      }, 140);
    }

    function open(idx, el) {
      trigger = el || document.activeElement;
      resetZoom(true);
      setSlide(idx);

      // FLIP starting offset from tapped thumbnail
      if (el && !prefersReducedMotion && wrap) {
        const r = el.getBoundingClientRect();
        const dx = r.left + r.width / 2 - window.innerWidth / 2;
        const dy = r.top + r.height / 2 - window.innerHeight / 2;
        const s = Math.max(0.28, Math.min(0.85, r.width / Math.min(window.innerWidth * 0.85, 720)));
        wrap.classList.add('is-dragging');
        wrap.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      }

      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      lockBodyScroll();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (wrap) {
            wrap.classList.remove('is-dragging');
            wrap.style.transform = '';
          }
          if (closeBtn) closeBtn.focus();
        });
      });
    }

    function close() {
      if (!lightbox.classList.contains('active')) return;
      resetZoom(false);

      // Animate back toward current card when visible
      const targetCard = items[index]?.card || trigger;
      if (targetCard && !prefersReducedMotion && wrap) {
        const r = targetCard.getBoundingClientRect();
        if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) {
          const dx = r.left + r.width / 2 - window.innerWidth / 2;
          const dy = r.top + r.height / 2 - window.innerHeight / 2;
          wrap.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.45)`;
        }
      }

      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      unlockBodyScroll();
      if (trigger?.focus) trigger.focus();

      setTimeout(() => {
        if (!lightbox.classList.contains('active')) {
          if (wrap) wrap.style.transform = '';
          lbImg.removeAttribute('src');
          lbImg.hidden = true;
        }
      }, 300);
    }

    cards.forEach((c, i) => c.addEventListener('click', () => open(i, c)));
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); close(); });
    if (zoomBtn) zoomBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleZoom(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); navigate(-1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); navigate(1); });
    if (stage) {
      stage.addEventListener('click', (e) => {
        if (e.target === stage && zoomScale <= 1.03) close();
      });
    }
    if (lbImg) {
      lbImg.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleZoom(e.clientX, e.clientY);
      });
    }

    // Keyboard + Focus trap
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); navigate(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); navigate(1); }
      else if (e.key === 'Tab') {
        const focusables = Array.from(lightbox.querySelectorAll('button:not([disabled])'))
          .filter(el => getComputedStyle(el).pointerEvents !== 'none');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Touch gestures: swipe, pinch-to-zoom, double-tap zoom, pan when zoomed
    if (stage) {
      let mode = null;
      let sx = 0, sy = 0, spx = 0, spy = 0, pinchDist = 0, pinchScale = 1, lastTap = 0, swipeDx = 0;
      const dist = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);

      stage.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          mode = 'pinch';
          pinchDist = dist(e.touches[0], e.touches[1]);
          pinchScale = zoomScale;
          wrap.classList.add('is-dragging');
          return;
        }
        if (e.touches.length === 1) {
          const t = e.touches[0];
          const now = Date.now();
          if (now - lastTap < 280 && e.target === lbImg) {
            lastTap = 0;
            mode = null;
            toggleZoom(t.clientX, t.clientY);
            return;
          }
          lastTap = now;
          sx = t.clientX; sy = t.clientY;
          spx = panX; spy = panY;
          swipeDx = 0;
          mode = zoomScale > 1.03 ? 'pan' : 'swipe';
        }
      }, { passive: true });

      stage.addEventListener('touchmove', (e) => {
        if (mode === 'pinch' && e.touches.length === 2 && pinchDist > 0) {
          e.preventDefault();
          zoomScale = Math.max(1, Math.min(3.5, pinchScale * (dist(e.touches[0], e.touches[1]) / pinchDist)));
          const c = clampPan(panX, panY, zoomScale);
          panX = c.x; panY = c.y;
          applyTransform(true);
        } else if (mode === 'pan' && e.touches.length === 1) {
          e.preventDefault();
          const c = clampPan(spx + e.touches[0].clientX - sx, spy + e.touches[0].clientY - sy, zoomScale);
          panX = c.x; panY = c.y;
          applyTransform(true);
        } else if (mode === 'swipe' && e.touches.length === 1) {
          const dx = e.touches[0].clientX - sx;
          const dy = e.touches[0].clientY - sy;
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
            e.preventDefault();
            swipeDx = dx;
            wrap.classList.add('is-dragging');
            wrap.style.transform = `translate3d(${(dx * 0.45).toFixed(1)}px, 0, 0)`;
          }
        }
      }, { passive: false });

      stage.addEventListener('touchend', (e) => {
        if (mode === 'pinch') {
          zoomScale < 1.08 ? resetZoom(false) : applyTransform(false);
        } else if (mode === 'pan') {
          applyTransform(false);
        } else if (mode === 'swipe') {
          wrap.classList.remove('is-dragging');
          if (Math.abs(swipeDx) > 48) navigate(swipeDx < 0 ? 1 : -1);
          else wrap.style.transform = '';
        }
        if (e.touches.length === 0) { mode = null; swipeDx = 0; }
      }, { passive: true });
    }
  }

  // ===== GEAR 3D TILT (DESKTOP FINE POINTERS ONLY) =====
  function setupGearTilt() {
    if (!isFinePointer || prefersReducedMotion) return;
    const visual = document.getElementById('gearVisual');
    const target = document.getElementById('gearTiltTarget');
    if (!visual || !target) return;

    visual.addEventListener('mouseenter', () => target.classList.add('is-tilting'));
    visual.addEventListener('mousemove', (e) => {
      const r = visual.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.style.transform = `rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 6.5).toFixed(2)}deg) scale(1.02)`;
    });
    visual.addEventListener('mouseleave', () => {
      target.classList.remove('is-tilting');
      target.style.transform = '';
    });
  }

  // ===== SPOTLIGHT CARDS & MAGNETIC BUTTONS (FINE POINTERS ONLY) =====
  function setupSpotlightAndMagnetic() {
    if (!isFinePointer || prefersReducedMotion) return;

    document.querySelectorAll('.spotlight-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
      }, { passive: true });
    });

    document.querySelectorAll('.nav-icon-link, .footer-icon-link, .edits-cta-btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const px = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1);
        const py = ((e.clientY - r.top - r.height / 2) * 0.18).toFixed(1);
        btn.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }, { passive: true });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ===== BATCHED SAFETY FALLBACK (ZERO FORCED REFLOW) =====
  function setupFallback() {
    setTimeout(() => {
      const vh = window.innerHeight + 120;
      const pending = [];
      document.querySelectorAll('.reveal:not(.visible), .sketch-card:not(.visible)').forEach(el => {
        if (el.getBoundingClientRect().top < vh) pending.push(el);
      });
      pending.forEach(el => el.classList.add('visible'));
    }, 2200);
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
  setupGearTilt();
  setupSpotlightAndMagnetic();
  setupFallback();
  setupInAppBanner();
})();
