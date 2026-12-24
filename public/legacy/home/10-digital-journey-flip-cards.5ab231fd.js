  (() => {
    'use strict';
    const servicesSection = document.getElementById('services');
    if (!servicesSection) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileSliderQuery = window.matchMedia('(max-width: 760px)');
    const cards = [...servicesSection.querySelectorAll('.flip-card')];
    let updateAutoplay = () => {};

    cards.forEach((card) => {
      const openButton = card.querySelector('.flip-toggle');
      const closeButton = card.querySelector('.flip-back-button');
      const back = card.querySelector('.flip-card-back');
      const contact = card.querySelector('.feature-back-link');
      if (!openButton || !closeButton || !back || !contact) return;

      const setFlipped = (flipped) => {
        card.classList.toggle('is-flipped', flipped);
        openButton.setAttribute('aria-expanded', String(flipped));
        openButton.tabIndex = flipped ? -1 : 0;
        back.setAttribute('aria-hidden', String(!flipped));
        contact.tabIndex = flipped ? 0 : -1;
        closeButton.tabIndex = flipped ? 0 : -1;
        updateAutoplay();
      };

      openButton.addEventListener('click', () => setFlipped(true));
      closeButton.addEventListener('click', () => {
        setFlipped(false);
        openButton.focus({ preventScroll: true });
      });
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && card.classList.contains('is-flipped')) {
          setFlipped(false);
          openButton.focus({ preventScroll: true });
        }
      });
    });

    // Mobile horizontal slider controls + autoplay for journey cards
    const sliderTrack = servicesSection.querySelector('.features');
    const prevButton = servicesSection.querySelector('.services-slider-prev');
    const nextButton = servicesSection.querySelector('.services-slider-next');
    const dots = [...servicesSection.querySelectorAll('.services-slider-dot')];
    if (!sliderTrack || !cards.length || !prevButton || !nextButton || !dots.length) return;

    const AUTOPLAY_DELAY = 3400;
    let activeIndex = 0;
    let scrollFrame = 0;
    let autoplayTimer = 0;
    let sliderVisible = false;
    let interactionPaused = false;
    let resumeTimer = 0;

    const syncSlider = () => {
      const viewportCenter = sliderTrack.scrollLeft + sliderTrack.clientWidth / 2;
      let nearest = 0;
      let bestDistance = Infinity;
      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(cardCenter - viewportCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = index;
        }
      });
      activeIndex = nearest;
      dots.forEach((dot, index) => {
        const active = index === activeIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', String(active));
      });
      prevButton.disabled = activeIndex === 0;
      nextButton.disabled = activeIndex === cards.length - 1;
    };

    const goToCard = (index) => {
      const targetIndex = ((index % cards.length) + cards.length) % cards.length;
      const targetCard = cards[targetIndex];
      const left = Math.max(0, targetCard.offsetLeft - (sliderTrack.clientWidth - targetCard.offsetWidth) / 2);
      sliderTrack.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearTimeout(autoplayTimer);
        autoplayTimer = 0;
      }
    };

    const canAutoplay = () => (
      !reduceMotion &&
      mobileSliderQuery.matches &&
      sliderVisible &&
      !document.hidden &&
      !interactionPaused &&
      !cards.some((card) => card.classList.contains('is-flipped'))
    );

    const scheduleAutoplay = () => {
      stopAutoplay();
      if (!canAutoplay()) return;
      autoplayTimer = setTimeout(() => {
        autoplayTimer = 0;
        if (!canAutoplay()) return;
        goToCard((activeIndex + 1) % cards.length);
        scheduleAutoplay();
      }, AUTOPLAY_DELAY);
    };

    updateAutoplay = () => {
      if (canAutoplay()) {
        if (!autoplayTimer) scheduleAutoplay();
      } else {
        stopAutoplay();
      }
    };

    const pauseTemporarily = (delay = 4600) => {
      stopAutoplay();
      if (resumeTimer) clearTimeout(resumeTimer);
      interactionPaused = true;
      resumeTimer = setTimeout(() => {
        interactionPaused = false;
        updateAutoplay();
      }, delay);
    };

    prevButton.addEventListener('click', () => {
      pauseTemporarily();
      goToCard(Math.max(0, activeIndex - 1));
    });
    nextButton.addEventListener('click', () => {
      pauseTemporarily();
      goToCard(Math.min(cards.length - 1, activeIndex + 1));
    });
    dots.forEach((dot, index) => dot.addEventListener('click', () => {
      pauseTemporarily();
      goToCard(index);
    }));

    sliderTrack.addEventListener('touchstart', () => {
      if (resumeTimer) clearTimeout(resumeTimer);
      interactionPaused = true;
      stopAutoplay();
    }, { passive: true });
    sliderTrack.addEventListener('touchend', () => pauseTemporarily(4200), { passive: true });
    sliderTrack.addEventListener('pointerdown', () => {
      if (resumeTimer) clearTimeout(resumeTimer);
      interactionPaused = true;
      stopAutoplay();
    }, { passive: true });
    sliderTrack.addEventListener('pointerup', () => pauseTemporarily(4200), { passive: true });
    sliderTrack.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        syncSlider();
        scrollFrame = 0;
      });
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        sliderVisible = entry.isIntersecting;
        updateAutoplay();
      }, { threshold: .2 }).observe(servicesSection);
    } else {
      sliderVisible = true;
    }
    document.addEventListener('visibilitychange', updateAutoplay);

    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      syncSlider();
      updateAutoplay();
    }, { passive: true });

    syncSlider();
    updateAutoplay();
  })();
