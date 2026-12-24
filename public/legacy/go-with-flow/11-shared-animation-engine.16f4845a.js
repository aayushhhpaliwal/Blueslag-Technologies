(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !reduceMotion && Boolean(window.gsap && window.ScrollTrigger);

  // Pause CSS animations outside the viewport to save mobile battery & GPU
  const motionSections = [...document.querySelectorAll('.hero, .pm-hero, .service-showcase')];
  if (motionSections.length) {
    if ('IntersectionObserver' in window) {
      const motionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('is-motion-visible', entry.isIntersecting));
      }, { rootMargin: '120px 0px', threshold: 0 });
      motionSections.forEach((section) => motionObserver.observe(section));
    } else {
      motionSections.forEach((section) => section.classList.add('is-motion-visible'));
    }
  }

  // Fallback reveal observer if GSAP is blocked or reduced-motion is enabled
  const reveals = [...document.querySelectorAll('.reveal')];
  if (!hasGsap) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: .09, rootMargin: '0px 0px -35px 0px' });
      reveals.forEach((el) => revealObserver.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('visible'));
    }
    (window.bsOnGsapFallback || []).forEach((fn) => fn());
    return;
  }

  // Initialize GSAP ScrollTrigger
  document.documentElement.classList.add('gsap-enabled');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const isMobileViewport = window.matchMedia('(max-width: 760px)').matches;

  // Run section-level GSAP hooks (Section 02 & Section 03)
  (window.bsOnGsapReady || []).forEach((fn) => fn({ gsap, ScrollTrigger, isMobileViewport, finePointer }));

  // Lightweight one-shot .reveal entrances (releases GPU layers after settling)
  gsap.utils.toArray('.reveal').forEach((element) => {
    const bounds = element.getBoundingClientRect();
    if (bounds.top < window.innerHeight * .95) return;
    const delay = Number.parseFloat(getComputedStyle(element).getPropertyValue('--i')) || 0;
    let revealed = false;
    gsap.set(element, { autoAlpha: 0, y: isMobileViewport ? 18 : 28 });
    const revealNow = () => {
      if (revealed) return;
      revealed = true;
      gsap.to(element, {
        autoAlpha: 1,
        y: 0,
        duration: .58,
        delay: Math.min(delay * .05, .25),
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility'
      });
    };
    ScrollTrigger.create({
      trigger: element,
      start: 'top 92%',
      once: true,
      onEnter: revealNow,
      onRefresh: (self) => {
        if (self.progress > 0 || element.getBoundingClientRect().top < window.innerHeight * .95) {
          revealNow();
          self.kill();
        }
      }
    });
  });

  // Subtle desktop-only scroll parallax on small accent elements
  if (!isMobileViewport) {
    gsap.utils.toArray('.result strong').forEach((element, index) => {
      element.classList.add('parallax-layer');
      const range = 10;
      gsap.fromTo(element,
        { yPercent: range },
        {
          yPercent: -range,
          ease: 'none',
          scrollTrigger: {
            trigger: element.closest('section') || element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: .8 + (index % 3) * .08
          }
        }
      );
    });
  }

  // Lightweight desktop-only card icon pointer micro-shift (cached card rect)
  const motionCards = [...document.querySelectorAll('.service, .result')];
  if (finePointer) {
    motionCards.forEach((card) => {
      const layers = [...card.querySelectorAll('.info-icon, .corner')];
      if (!layers.length) return;
      layers.forEach((layer) => layer.classList.add('card-parallax-layer'));
      let frame = 0;
      let rect = null;

      card.addEventListener('pointerenter', () => {
        rect = card.getBoundingClientRect();
      }, { passive: true });

      card.addEventListener('pointermove', (event) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          if (!rect) rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / (rect.width || 1) - .5;
          const y = (event.clientY - rect.top) / (rect.height || 1) - .5;
          layers.forEach((layer, index) => {
            const depth = 5 + (index + 1) * 3;
            layer.style.setProperty('--card-shift-x', `${x * depth}px`);
            layer.style.setProperty('--card-shift-y', `${y * depth}px`);
          });
          frame = 0;
        });
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        if (frame) { cancelAnimationFrame(frame); frame = 0; }
        rect = null;
        layers.forEach((layer) => {
          layer.style.setProperty('--card-shift-x', '0px');
          layer.style.setProperty('--card-shift-y', '0px');
        });
      });
    });
  }

  // GPU-composited floating heading blobs, paused cleanly when off-screen
  const blobTweens = [];
  document.querySelectorAll('.heading-float-blob').forEach((blob, index) => {
    gsap.set(blob, { y: index % 2 === 0 ? -14 : 14, rotation: index % 2 === 0 ? -7 : 7 });
    const tween = gsap.to(blob, {
      y: index % 2 === 0 ? 18 : -18,
      rotation: index % 2 === 0 ? 9 : -9,
      scaleX: index % 2 === 0 ? 1.07 : .94,
      scaleY: index % 2 === 0 ? .94 : 1.07,
      duration: 4.8 + (index % 4) * .7,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      paused: true
    });
    blobTweens.push({ target: blob.closest('section') || blob, tween });
  });
  if (blobTweens.length) {
    if ('IntersectionObserver' in window) {
      const blobObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          blobTweens.forEach((item) => {
            if (item.target === entry.target) {
              if (entry.isIntersecting) item.tween.play();
              else item.tween.pause();
            }
          });
        });
      }, { rootMargin: '120px 0px', threshold: 0 });
      new Set(blobTweens.map((item) => item.target)).forEach((target) => blobObserver.observe(target));
    } else {
      blobTweens.forEach((item) => item.tween.play());
    }
  }

  const refreshSafe = () => {
    const atTopWithoutHash = !window.location.hash && window.scrollY === 0;
    ScrollTrigger.refresh();
    if (atTopWithoutHash && window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'auto' });
  };
  requestAnimationFrame(refreshSafe);
  window.addEventListener('load', refreshSafe, { once: true });
})();
