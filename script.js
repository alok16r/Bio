// ===== ALOK'S CREATIVE SPACE — Script (Futuristic Upgrade) =====

(function () {
  'use strict';

  // ===== DOM ELEMENTS =====
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');

  // Detect mobile for adjusted thresholds
  const isMobile = window.innerWidth < 768;

  // Reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== SCROLL PROGRESS INDICATOR =====
  function setupScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.id = 'scrollProgress';
    document.body.prepend(bar);

    function updateProgress() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = Math.min(progress, 100) + '%';
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // ===== HERO PARTICLES =====
  const PARTICLE_COLORS = ['#a855f7', '#3b82f6', '#06b6d4', '#ec4899', '#8b5cf6', '#22d3ee'];

  function createParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    const count = isMobile ? 15 : 35;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.classList.add('hero-particle');

      const size = (2 + Math.random() * 4).toFixed(1) + 'px';
      const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];

      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDuration = (10 + Math.random() * 18) + 's';
      particle.style.animationDelay = (Math.random() * 14) + 's';
      particle.style.width = size;
      particle.style.height = size;
      particle.style.background = color;
      particle.style.boxShadow = `0 0 ${4 + Math.random() * 8}px ${color}`;
      particle.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);

      container.appendChild(particle);
    }
  }

  // ===== HERO GRID =====
  function setupHeroGrid() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const grid = document.createElement('div');
    grid.className = 'hero-grid';
    hero.insertBefore(grid, hero.firstChild);
  }

  // ===== NAV SCROLL EFFECT =====
  function handleNavScroll() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  // ===== MOBILE NAV =====
  function toggleMobileNav() {
    hamburger.classList.toggle('active');
    mobileNav.classList.toggle('active');
    document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
  }

  function closeMobileNav() {
    hamburger.classList.remove('active');
    mobileNav.classList.remove('active');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMobileNav);
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // ===== SCROLL REVEAL (generic .reveal elements) =====
  function setupScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '60px 0px 0px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  // ===== SKETCH PROGRESSIVE REVEAL =====
  function setupSketchReveal() {
    const sketchCards = document.querySelectorAll('.sketch-card');
    const cols = isMobile ? 2 : 4;

    const sketchObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.dataset.index) || 0;
          // Stagger by column position for masonry feel
          const colPos = index % cols;
          const rowPos = Math.floor(index / cols);
          const delay = colPos * 70 + rowPos * 20;

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          sketchObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '60px 0px 0px 0px'
    });

    sketchCards.forEach(card => {
      sketchObserver.observe(card);
      // Subtle random rotation on desktop
      if (!isMobile && !prefersReducedMotion) {
        const rotation = (Math.random() * 3 - 1.5).toFixed(1);
        card.style.transform = `translateY(50px) scale(0.93) rotate(${rotation}deg)`;

        card.addEventListener('transitionend', (e) => {
          if (e.propertyName === 'transform' && card.classList.contains('visible') && !card.matches(':hover')) {
            card.style.transform = `rotate(${rotation}deg)`;
          }
        });
      }
    });
  }

  // ===== ANIMATED EDITING JOURNEY TIMELINE =====
  function setupJourneyAnimation() {
    const timeline = document.getElementById('journeyTimeline');
    const progressLine = document.getElementById('journeyProgressLine');
    const steps = document.querySelectorAll('.journey-step');
    if (!timeline || !progressLine || steps.length === 0) return;

    let animated = false;

    const journeyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          animateTimeline();
          journeyObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '40px 0px 0px 0px'
    });

    journeyObserver.observe(timeline);

    function animateTimeline() {
      steps.forEach((step, i) => {
        const delay = i * 280;

        setTimeout(() => {
          step.classList.add('visible');

          if (i === 0) {
            progressLine.style.height = '0px';
          } else {
            const firstStep = steps[0];
            const currentStep = steps[i];
            const lineHeight = (currentStep.getBoundingClientRect().top + 9) -
                               (firstStep.getBoundingClientRect().top + 9);
            progressLine.style.height = lineHeight + 'px';
          }
        }, delay);
      });
    }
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

  // ===== LIGHTBOX =====
  const sketchCards = document.querySelectorAll('.sketch-card');
  const sketchSrcs = [];
  let currentLightboxIndex = 0;

  sketchCards.forEach((card) => {
    const img = card.querySelector('img');
    if (img) sketchSrcs.push(img.src);
  });

  function openLightbox(index) {
    currentLightboxIndex = index;
    lightboxImg.src = sketchSrcs[index];
    lightboxCounter.textContent = (index + 1) + ' / ' + sketchSrcs.length;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!lightbox.classList.contains('active')) {
        lightboxImg.src = '';
      }
    }, 400);
  }

  function navigateLightbox(direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex < 0) currentLightboxIndex = sketchSrcs.length - 1;
    if (currentLightboxIndex >= sketchSrcs.length) currentLightboxIndex = 0;

    lightboxImg.classList.add('lightbox-animating');
    lightboxImg.style.transform = 'scale(0.9)';
    lightboxImg.style.opacity = '0.4';

    setTimeout(() => {
      lightboxImg.src = sketchSrcs[currentLightboxIndex];
      lightboxCounter.textContent = (currentLightboxIndex + 1) + ' / ' + sketchSrcs.length;
      lightboxImg.style.transform = 'scale(1)';
      lightboxImg.style.opacity = '1';
      setTimeout(() => lightboxImg.classList.remove('lightbox-animating'), 500);
    }, 180);
  }

  sketchCards.forEach((card, i) => {
    card.addEventListener('click', () => openLightbox(i));
  });

  lightboxClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateLightbox(-1);
  });

  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateLightbox(1);
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  // Touch swipe on lightbox
  let touchStartX = 0;
  let touchStartY = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diffX = touchStartX - e.changedTouches[0].screenX;
    const diffY = touchStartY - e.changedTouches[0].screenY;
    // Only swipe horizontal if not primarily vertical
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      navigateLightbox(diffX > 0 ? 1 : -1);
    }
  }, { passive: true });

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

  // ===== STAT COUNTERS =====
  function setupStatCounters() {
    const counters = document.querySelectorAll('.stat-counter');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          const endValue = parseInt(target.getAttribute('data-target'));
          const duration = 2200;
          let startTime = null;

          function easeOutExpo(x) {
            return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
          }

          function animate(currentTime) {
            if (!startTime) startTime = currentTime;
            const progress = (currentTime - startTime) / duration;
            if (progress < 1) {
              const currentVal = Math.floor(easeOutExpo(progress) * endValue);
              target.innerText = currentVal;
              requestAnimationFrame(animate);
            } else {
              target.innerText = endValue;
            }
          }
          requestAnimationFrame(animate);
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  // ===== DEVICE 3D TILT (desktop only) =====
  function setupDeviceTilt() {
    if (isMobile || prefersReducedMotion) return;
    const visuals = document.querySelectorAll('.gear-device-visual');

    visuals.forEach(visual => {
      const img = visual.querySelector('img');
      if (!img) return;

      visual.addEventListener('mousemove', (e) => {
        const rect = visual.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        img.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.06)`;
      });

      visual.addEventListener('mouseleave', () => {
        img.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      });
    });
  }

  // ===== MAGNETIC CONNECT BUTTONS =====
  function setupMagneticConnect() {
    if (isMobile || prefersReducedMotion) return;
    const cards = document.querySelectorAll('.connect-card');

    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const pullX = (x - centerX) * 0.08;
        const pullY = (y - centerY) * 0.08;

        card.style.transform = `translate(${pullX}px, ${pullY}px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  // ===== EDITS CTA MOUSE TRACKING GLOW =====
  function setupEditsCTAGlow() {
    const ctaCard = document.getElementById('editsCta');
    if (!ctaCard || isMobile) return;

    const glow = ctaCard.querySelector('.edits-cta-glow');
    if (!glow) return;

    ctaCard.addEventListener('mousemove', (e) => {
      const rect = ctaCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xPct = (x / rect.width) * 100;
      const yPct = (y / rect.height) * 100;

      glow.style.left = xPct + '%';
      glow.style.top = yPct + '%';
    });
  }

  // ===== MICRO-INTERACTION: Sketch card tap ripple (mobile) =====
  function setupSketchTapFeedback() {
    if (!isMobile) return;
    const cards = document.querySelectorAll('.sketch-card');

    cards.forEach(card => {
      card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(0.97)';
      }, { passive: true });

      card.addEventListener('touchend', () => {
        card.style.transform = '';
      }, { passive: true });
    });
  }

  // ===== SECTION ACTIVE LINK HIGHLIGHT =====
  function setupActiveNavLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '-60px 0px 0px 0px'
    });

    sections.forEach(section => sectionObserver.observe(section));
  }

  // ===== INIT =====
  setupScrollProgress();

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  setupHeroGrid();
  createParticles();
  setupScrollReveal();
  setupSketchReveal();
  setupJourneyAnimation();
  setupGearReveal();
  setupConnectReveal();
  setupFallback();

  // Cinematic additions
  setupStatCounters();
  setupDeviceTilt();
  setupMagneticConnect();
  setupEditsCTAGlow();
  setupSketchTapFeedback();
  setupActiveNavLinks();

})();
