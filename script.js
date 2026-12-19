// ===== ALOK'S CREATIVE SPACE — Script (Futuristic Upgrade) =====

(function () {
  'use strict';

  // ===== DOM ELEMENTS =====
  const siteHeader = document.getElementById('siteHeader');
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const scrollProgressBar = document.getElementById('scrollProgress');
  const lightbox = document.getElementById('lightbox');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxImgWrap = document.getElementById('lightboxImgWrap');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxZoom = document.getElementById('lightboxZoom');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');

  // Pointer & motion capabilities
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile = !isFinePointer || window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== BODY SCROLL LOCK (iOS-safe) =====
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

  // ===== SCROLL PROGRESS INDICATOR (GPU transform) =====
  function setupScrollProgress() {
    const bar = scrollProgressBar;
    if (!bar) return;

    let rafId = null;
    function updateProgress() {
      rafId = null;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    }

    function onScroll() {
      if (rafId === null) rafId = requestAnimationFrame(updateProgress);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();
  }

  // ===== HERO REVEAL & SUBTLE PARALLAX =====
  function setupHero() {
    const title = document.getElementById('heroTitle');
    const enters = document.querySelectorAll('.hero-enter');
    const revealHero = () => {
      if (title) title.classList.add('is-revealed');
      enters.forEach(el => el.classList.add('is-revealed'));
    };

    if (prefersReducedMotion) {
      revealHero();
      return;
    }

    requestAnimationFrame(() => requestAnimationFrame(revealHero));

    const hero = document.getElementById('hero');
    const heroBg = document.getElementById('heroBg');
    if (!hero || !heroBg) return;

    let rafId = null;
    function updateParallax() {
      rafId = null;
      const scrollY = window.scrollY || 0;
      const heroHeight = hero.offsetHeight || window.innerHeight;
      if (scrollY <= heroHeight * 1.25) {
        const offset = Math.min(scrollY * 0.16, 110);
        heroBg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    }

    window.addEventListener('scroll', () => {
      if (rafId === null) rafId = requestAnimationFrame(updateParallax);
    }, { passive: true });
  }

  // ===== NAV SCROLL EFFECT (Hide on scroll down, show on scroll up) =====
  let lastScrollY = window.scrollY || 0;
  let navRaf = null;

  function handleNavScroll() {
    if (navRaf !== null) return;
    navRaf = requestAnimationFrame(() => {
      navRaf = null;
      if (scrollLockCount > 0) return;

      const currentY = Math.max(window.scrollY || 0, 0);
      if (currentY > 40) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }

      if (siteHeader) {
        const delta = currentY - lastScrollY;
        if (currentY <= 80) {
          siteHeader.classList.remove('nav--hidden');
        } else if (delta > 8) {
          siteHeader.classList.add('nav--hidden');
        } else if (delta < -6) {
          siteHeader.classList.remove('nav--hidden');
        }
      }
      lastScrollY = currentY;
    });
  }

  // ===== MOBILE NAV =====
  function openMobileNav() {
    if (mobileNav.classList.contains('active')) return;
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('active');
    mobileNav.setAttribute('aria-hidden', 'false');
    if (siteHeader) siteHeader.classList.remove('nav--hidden');
    lockBodyScroll();
  }

  function closeMobileNav() {
    if (!mobileNav.classList.contains('active')) return;
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('active');
    mobileNav.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
  }

  function toggleMobileNav() {
    if (mobileNav.classList.contains('active')) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  }

  hamburger.addEventListener('click', toggleMobileNav);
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

  // ===== SCROLL REVEAL (generic .reveal elements, run once) =====
  function setupScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -36px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  // ===== SKETCH PROGRESSIVE REVEAL & BLUR-UP =====
  function setupSketchGallery() {
    const cards = document.querySelectorAll('.sketch-card');
    if (!cards.length) return;

    cards.forEach(card => {
      const img = card.querySelector('img');
      if (!img) return;
      const markLoaded = () => card.classList.add('is-loaded');
      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markLoaded, { once: true });
      }
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      cards.forEach(card => card.classList.add('visible'));
      return;
    }

    const cols = window.innerWidth < 768 ? 2 : (window.innerWidth <= 1024 ? 3 : 4);
    const sketchObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.dataset.index, 10) || 0;
          const delay = (idx % cols) * 55;
          setTimeout(() => entry.target.classList.add('visible'), delay);
          sketchObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.04,
      rootMargin: '0px 0px 40px 0px'
    });

    cards.forEach(card => sketchObserver.observe(card));
  }

  // ===== ANIMATED EDITING JOURNEY TIMELINE (GPU scaleY) =====
  function setupJourneyAnimation() {
    const timeline = document.getElementById('journeyTimeline');
    const progressLine = document.getElementById('journeyProgressLine');
    const steps = document.querySelectorAll('.journey-step');
    if (!timeline || !progressLine || steps.length === 0) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      steps.forEach(step => step.classList.add('visible'));
      progressLine.style.transform = 'scaleY(1)';
      return;
    }

    let animated = false;
    const journeyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          const total = steps.length;
          steps.forEach((step, i) => {
            setTimeout(() => {
              step.classList.add('visible');
              const ratio = total > 1 ? i / (total - 1) : 1;
              progressLine.style.transform = `scaleY(${ratio})`;
            }, i * 210);
          });
          journeyObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -30px 0px'
    });

    journeyObserver.observe(timeline);
  }

  // ===== SAFETY FALLBACK =====
  function setupFallback() {
    setTimeout(() => {
      document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
          el.classList.add('visible');
        }
      });

      document.querySelectorAll('.sketch-card:not(.visible)').forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
          card.classList.add('visible');
        }
      });

      const journeySteps = document.querySelectorAll('.journey-step:not(.visible)');
      if (journeySteps.length > 0) {
        const timeline = document.getElementById('journeyTimeline');
        if (timeline) {
          const rect = timeline.getBoundingClientRect();
          if (rect.top < window.innerHeight + 100) {
            journeySteps.forEach((step, i) => {
              setTimeout(() => step.classList.add('visible'), i * 150);
            });
          }
        }
      }

      document.querySelectorAll('.gear-device:not(.visible)').forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
          card.classList.add('visible');
        }
      });

      document.querySelectorAll('.connect-card:not(.visible)').forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) {
          card.classList.add('visible');
        }
      });
    }, 2000);
  }

  // ===== LIGHTBOX (Swipe, Pinch-to-Zoom, Double-Tap, Preload, Focus Trap) =====
  const sketchCards = Array.from(document.querySelectorAll('.sketch-card'));
  const sketchItems = sketchCards.map((card) => {
    const img = card.querySelector('img');
    return {
      src: img ? (img.dataset.full || img.currentSrc || img.getAttribute('src')) : '',
      alt: img ? img.alt : 'Sketch'
    };
  });

  let currentLightboxIndex = 0;
  let lastTriggerEl = null;
  let zoomScale = 1;
  let panX = 0;
  let panY = 0;

  function applyLightboxTransform(instant) {
    if (!lightboxImgWrap) return;
    if (instant) {
      lightboxImgWrap.classList.add('is-dragging');
    } else {
      lightboxImgWrap.classList.remove('is-dragging');
    }
    lightboxImgWrap.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`;
    const zoomed = zoomScale > 1.02;
    lightbox.classList.toggle('is-zoomed', zoomed);
    if (lightboxZoom) {
      lightboxZoom.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
    }
  }

  function clampPan(x, y, scale) {
    if (scale <= 1 || !lightboxImg) return { x: 0, y: 0 };
    const maxX = (lightboxImg.offsetWidth * (scale - 1)) / 2 + 24;
    const maxY = (lightboxImg.offsetHeight * (scale - 1)) / 2 + 24;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y))
    };
  }

  function resetZoom(instant) {
    zoomScale = 1;
    panX = 0;
    panY = 0;
    applyLightboxTransform(instant);
  }

  function toggleZoom(clientX, clientY) {
    if (zoomScale > 1.05) {
      resetZoom(false);
      return;
    }
    const targetScale = 2.25;
    if (clientX !== undefined && clientY !== undefined && lightboxStage) {
      const rect = lightboxStage.getBoundingClientRect();
      const offsetX = (rect.left + rect.width / 2 - clientX) * (targetScale - 1) * 0.7;
      const offsetY = (rect.top + rect.height / 2 - clientY) * (targetScale - 1) * 0.7;
      const clamped = clampPan(offsetX, offsetY, targetScale);
      panX = clamped.x;
      panY = clamped.y;
    }
    zoomScale = targetScale;
    applyLightboxTransform(false);
  }

  const preloadedUrls = new Set();
  function preloadNeighbors(index) {
    const total = sketchItems.length;
    if (total < 2) return;
    [(index - 1 + total) % total, (index + 1) % total].forEach(idx => {
      const url = sketchItems[idx] && sketchItems[idx].src;
      if (url && !preloadedUrls.has(url)) {
        preloadedUrls.add(url);
        const preloadImg = new Image();
        preloadImg.decoding = 'async';
        preloadImg.src = url;
      }
    });
  }

  function setLightboxSlide(index) {
    const item = sketchItems[index];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCounter.textContent = `${index + 1} / ${sketchItems.length}`;
    preloadNeighbors(index);
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox || !sketchItems.length) return;
    lastTriggerEl = triggerEl || document.activeElement;
    currentLightboxIndex = index;
    resetZoom(true);
    setLightboxSlide(index);
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    lockBodyScroll();
    requestAnimationFrame(() => {
      lightboxImgWrap.classList.remove('is-dragging');
      lightboxImgWrap.style.transform = '';
      if (lightboxClose) lightboxClose.focus();
    });
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    resetZoom(false);
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
    setTimeout(() => {
      if (!lightbox.classList.contains('active')) {
        lightboxImg.removeAttribute('src');
      }
    }, 300);
  }

  function navigateLightbox(direction) {
    const total = sketchItems.length;
    if (total < 2) return;
    currentLightboxIndex = (currentLightboxIndex + direction + total) % total;
    resetZoom(true);
    lightboxImgWrap.classList.add('is-switching');

    setTimeout(() => {
      setLightboxSlide(currentLightboxIndex);
      lightboxImgWrap.classList.remove('is-dragging', 'is-switching');
      lightboxImgWrap.style.transform = '';
    }, 140);
  }

  sketchCards.forEach((card, i) => {
    card.addEventListener('click', () => openLightbox(i, card));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeLightbox();
    });
  }

  if (lightboxZoom) {
    lightboxZoom.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleZoom();
    });
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(-1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateLightbox(1);
    });
  }

  if (lightboxStage) {
    lightboxStage.addEventListener('click', (e) => {
      if (e.target === lightboxStage && zoomScale <= 1.02) {
        closeLightbox();
      }
    });
  }

  if (lightboxImg) {
    lightboxImg.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleZoom(e.clientX, e.clientY);
    });
  }

  // Keyboard navigation + Focus trap
  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      navigateLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      navigateLightbox(1);
    } else if (e.key === 'Tab') {
      const focusables = Array.from(lightbox.querySelectorAll('button:not([disabled])'))
        .filter(el => getComputedStyle(el).pointerEvents !== 'none');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Touch gestures: Swipe left/right, Pinch-to-Zoom, Double-Tap Zoom, Pan when zoomed
  if (lightboxStage) {
    let gestureMode = null; // 'swipe' | 'pan' | 'pinch'
    let startX = 0;
    let startY = 0;
    let startPanX = 0;
    let startPanY = 0;
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let lastTapTime = 0;
    let swipeDeltaX = 0;

    function getTouchDist(t1, t2) {
      return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    }

    lightboxStage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        gestureMode = 'pinch';
        pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
        pinchStartScale = zoomScale;
        lightboxImgWrap.classList.add('is-dragging');
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        const now = Date.now();
        if (now - lastTapTime < 280 && e.target === lightboxImg) {
          lastTapTime = 0;
          gestureMode = null;
          toggleZoom(t.clientX, t.clientY);
          return;
        }
        lastTapTime = now;
        startX = t.clientX;
        startY = t.clientY;
        startPanX = panX;
        startPanY = panY;
        swipeDeltaX = 0;
        gestureMode = zoomScale > 1.02 ? 'pan' : 'swipe';
      }
    }, { passive: true });

    lightboxStage.addEventListener('touchmove', (e) => {
      if (gestureMode === 'pinch' && e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        zoomScale = Math.max(1, Math.min(3.5, pinchStartScale * (dist / pinchStartDist)));
        const clamped = clampPan(panX, panY, zoomScale);
        panX = clamped.x;
        panY = clamped.y;
        applyLightboxTransform(true);
      } else if (gestureMode === 'pan' && e.touches.length === 1) {
        e.preventDefault();
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        const clamped = clampPan(startPanX + dx, startPanY + dy, zoomScale);
        panX = clamped.x;
        panY = clamped.y;
        applyLightboxTransform(true);
      } else if (gestureMode === 'swipe' && e.touches.length === 1) {
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
          e.preventDefault();
          swipeDeltaX = dx;
          lightboxImgWrap.classList.add('is-dragging');
          lightboxImgWrap.style.transform = `translate3d(${dx * 0.45}px, 0, 0)`;
        }
      }
    }, { passive: false });

    lightboxStage.addEventListener('touchend', (e) => {
      if (gestureMode === 'pinch') {
        if (zoomScale < 1.08) {
          resetZoom(false);
        } else {
          applyLightboxTransform(false);
        }
      } else if (gestureMode === 'pan') {
        applyLightboxTransform(false);
      } else if (gestureMode === 'swipe') {
        lightboxImgWrap.classList.remove('is-dragging');
        if (Math.abs(swipeDeltaX) > 48) {
          navigateLightbox(swipeDeltaX < 0 ? 1 : -1);
        } else {
          lightboxImgWrap.style.transform = '';
        }
      }
      if (e.touches.length === 0) {
        gestureMode = null;
        swipeDeltaX = 0;
      }
    }, { passive: true });
  }

  // ===== SMOOTH SCROLL FOR NAV LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const navHeight = nav.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // ===== GEAR SECTION REVEAL =====
  function setupGearReveal() {
    const gearDevices = document.querySelectorAll('.gear-device');
    if (gearDevices.length === 0) return;

    const gearObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          gearObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '40px 0px 0px 0px'
    });

    gearDevices.forEach(device => gearObserver.observe(device));
  }

  // ===== CONNECT SECTION REVEAL =====
  function setupConnectReveal() {
    const connectCards = document.querySelectorAll('.connect-card');
    if (connectCards.length === 0) return;

    const connectObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          connectObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '30px 0px 0px 0px'
    });

    connectCards.forEach(card => connectObserver.observe(card));
  }

  // ===== STAT COUNTERS (Eased on view) =====
  function setupStatCounters() {
    const counters = document.querySelectorAll('.stat-counter');
    if (!counters.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      counters.forEach(c => {
        c.textContent = c.getAttribute('data-target') || '0';
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          const endValue = parseInt(target.getAttribute('data-target'), 10) || 0;
          const duration = 1700;
          let startTime = null;
          target.textContent = '0';

          function easeOutExpo(x) {
            return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
          }

          function animate(currentTime) {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const currentVal = Math.round(easeOutExpo(progress) * endValue);
            target.textContent = String(currentVal);
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              target.textContent = String(endValue);
            }
          }
          requestAnimationFrame(animate);
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.35 });

    counters.forEach(c => observer.observe(c));
  }

  // ===== DEVICE 3D TILT (Desktop fine pointers only) =====
  function setupDeviceTilt() {
    if (!isFinePointer || prefersReducedMotion) return;
    const visual = document.getElementById('gearVisual');
    const target = document.getElementById('gearTiltTarget');
    if (!visual || !target) return;

    visual.addEventListener('mouseenter', () => {
      target.classList.add('is-tilting');
    });

    visual.addEventListener('mousemove', (e) => {
      const rect = visual.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const rotateX = (-ny * 6.5).toFixed(2);
      const rotateY = (nx * 6.5).toFixed(2);
      target.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    visual.addEventListener('mouseleave', () => {
      target.classList.remove('is-tilting');
      target.style.transform = '';
    });
  }

  // ===== MAGNETIC INTERACTIONS (Fine pointers only) =====
  function setupMagneticElements() {
    if (!isFinePointer || prefersReducedMotion) return;

    const connectCards = document.querySelectorAll('.connect-card');
    connectCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);
        const pullX = ((x - rect.width / 2) * 0.05).toFixed(1);
        const pullY = ((y - rect.height / 2) * 0.05 - 4).toFixed(1);
        card.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    const iconBtns = document.querySelectorAll('.nav-icon-link, .footer-icon-link');
    iconBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const pullX = ((e.clientX - rect.left - rect.width / 2) * 0.22).toFixed(1);
        const pullY = ((e.clientY - rect.top - rect.height / 2) * 0.22).toFixed(1);
        btn.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ===== MINIMAL CUSTOM CURSOR (Fine pointers only) =====
  function setupCustomCursor() {
    if (!isFinePointer || prefersReducedMotion) return;
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    function tick() {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      cursor.classList.add('is-visible');
      if (rafId === null) rafId = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-visible');
    });

    document.addEventListener('mouseover', (e) => {
      const interactive = e.target.closest('a, button, .sketch-card');
      cursor.classList.toggle('is-active', Boolean(interactive));
    }, { passive: true });
  }

  // ===== IN-APP BROWSER DISMISSIBLE BANNER =====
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
    const descEl = document.getElementById('inAppBannerDesc');

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const currentUrl = window.location.href;
        if (/Android/i.test(ua)) {
          const clean = currentUrl.replace(/^https?:\/\//, '');
          window.location.href = `intent://${clean}#Intent;scheme=https;action=android.intent.action.VIEW;end`;
          setTimeout(() => {
            if (descEl) descEl.textContent = 'Tap ⋮ (top right) → Open in browser.';
          }, 700);
        } else {
          if (descEl) descEl.textContent = 'Tap ••• or the Safari icon to open in your browser.';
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

  // ===== EDITS CTA POINTER SPOTLIGHT (Fine pointers only) =====
  function setupEditsCTAGlow() {
    const ctaCard = document.getElementById('editsCta');
    if (!ctaCard || !isFinePointer || prefersReducedMotion) return;

    ctaCard.addEventListener('mousemove', (e) => {
      const rect = ctaCard.getBoundingClientRect();
      ctaCard.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      ctaCard.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    });
  }

  // ===== SECTION ACTIVE LINK HIGHLIGHT =====
  function setupActiveNavLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a, .nav-mobile-links a');
    if (!sections.length || !navLinks.length) return;

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '-25% 0px -55% 0px'
    });

    sections.forEach(section => sectionObserver.observe(section));
  }

  // ===== INIT =====
  setupScrollProgress();

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  setupHero();
  setupScrollReveal();
  setupSketchGallery();
  setupJourneyAnimation();
  setupGearReveal();
  setupConnectReveal();
  setupFallback();

  // Cinematic additions
  setupStatCounters();
  setupDeviceTilt();
  setupMagneticElements();
  setupCustomCursor();
  setupEditsCTAGlow();
  setupActiveNavLinks();
  setupInAppBanner();

})();
