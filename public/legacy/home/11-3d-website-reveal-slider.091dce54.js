  (() => {
    'use strict';
    const revealShowcase = document.querySelector('.bs-reveal-showcase');
    if (!revealShowcase) return;

    // Editable client slides: add, remove, or swap screenshot, logo & website url here
    const slides = [
      { label: 'Aavira', brand: 'Aavira', url: 'https://aavirafoods.in/', logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/thumbnail_bf5d03c2-8fcd-4d4a-a5f4-bb3e6148bed9-1.png', accent: '#025b95', screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-aavirafoods-in-2026-11-16-18_03_01_2.png?v=1794834734' },
      { label: 'Poshtik', brand: 'Poshtik', url: 'https://www.poshtik.in/', logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/WhatsApp_Image_2026-06-16_at_4.20.30_PM-removebg-preview_6d2c7fc6-3644-4461-926b-b554d2ffd395-1.png', accent: '#287ca8', screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-poshtik-in-2026-11-16-18_41_07.png?v=1794834856' },
      { label: 'Smitam', brand: 'Smitam', url: 'https://smitamlifestyle.com/', logo: 'https://smitamlifestyle.com/cdn/shop/files/Smitam_Logo_39ebc32d-47ce-4ae1-9086-133e7c2d3e60.png?v=1785234332', accent: '#014876', screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-smitamlifestyle-2026-12-01-18_23_12.png?v=1796129681' },
      { label: 'Nutrafab', brand: 'Nutrafab', url: 'https://www.nutrafab.in/', logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/imgi_2_Nutrafab_Logo_Black.png', accent: '#3c88ad', screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-nutrafab-in-2026-11-16-17_48_23_1.png?v=1794831872' },
      { label: 'Lens 2 Kart', brand: 'Lens 2 Kart', url: 'https://lens2cart.com/', logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/imgi_2_l2c_page-0001-scaled.png', accent: '#025b95', screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-lens2cart-2026-11-16-17_40_04.png?v=1794831880' },
      { label: 'Cosmetic Kingdom', brand: 'Cosmetic Kingdom', url: 'https://cosmetickingdomindia.com/', logo: 'https://cosmetickingdomindia.com/cdn/shop/files/WhatsApp_Image_2026-09-04_at_3.26.53_PM_0d4f80bc-99d2-47e5-8c4a-24530583fba3.png?v=1788522803', accent: '#025b95', screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/cosmetic_kingdom.png?v=1796122234' },
      { label: 'Inktle', brand: 'Inktle', url: 'https://inktle.com/', logo: 'https://inktle.com/cdn/shop/files/Logo-v1_3ae0eb2a-2add-4c45-aed9-4618135bff6c.png?v=1784286876', accent: '#025b95', screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-inktle-2026-12-01-17_45_16.png?v=1796127362' },
       { label: 'The Flavour Bag', brand: 'The Flavour Bag', url: 'https://theflavorbag.com/', logo: 'https://theflavorbag.com/cdn/shop/files/Official_The_Flavor_Bag_logo_Logo_-_Landscape_80697af9-fc6a-42fe-9568-cbdb26aec8a8.png?v=1775297227', accent: '#025b95', screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-theflavorbag-2026-12-01-18_02_23.png?v=1796128372' }
    ];

    const cardsNode = revealShowcase.querySelector('.bs-reveal-cards');
    const dotsNode = revealShowcase.querySelector('.bs-reveal-dots');
    const screen = revealShowcase.querySelector('.bs-reveal-screen');
    const stage = revealShowcase.querySelector('.bs-reveal-stage');
    const phone = revealShowcase.querySelector('.bs-reveal-phone');
    const brandLink = revealShowcase.querySelector('.bs-reveal-brand-link');
    const brandLogo = revealShowcase.querySelector('.bs-reveal-brand-logo');
    const brandWordmark = revealShowcase.querySelector('.bs-reveal-brand-wordmark');
    const pauseButton = revealShowcase.querySelector('.bs-reveal-pause');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let position = 2;
    let active = 2;
    let lastFrame = 0;
    let tween = null;
    let hoverPaused = false;
    let userPaused = false;
    let manualPaused = false;
    let pausedByScreen = false;
    let startX = null;
    let showcaseVisible = true;
    let animationFrame = 0;

    const wrapDist = (index, current) => ((index - current + slides.length * 100 + slides.length / 2) % slides.length + slides.length) % slides.length - slides.length / 2;

    const goTo = (target) => {
      if (reducedQuery.matches) {
        position = target;
        update();
        layout();
        return;
      }
      tween = { from: position, to: target, start: performance.now(), duration: 1150 };
      startAnimation();
    };

    const cards = slides.map((slide, index) => {
      const card = document.createElement('div');
      card.className = 'bs-reveal-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Preview ${slide.label}`);
      card.style.setProperty('--card-accent', slide.accent);
      card.innerHTML = slide.logo
        ? `<img class="bs-reveal-card-logo" src="${slide.logo}" alt="${slide.brand} logo" loading="lazy" decoding="async"><strong class="bs-reveal-card-wordmark">${slide.brand}</strong>`
        : `<strong class="bs-reveal-card-wordmark">${slide.brand}</strong>`;

      const logo = card.querySelector('.bs-reveal-card-logo');
      if (logo) logo.addEventListener('error', () => card.classList.add('is-logo-error'), { once: true });
      cardsNode.append(card);

      const dot = document.createElement('button');
      dot.className = 'bs-reveal-dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Select ${slide.label}`);
      dotsNode.append(dot);

      const select = () => goTo(position + wrapDist(index, position));
      card.addEventListener('click', select);
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select();
        }
      });
      dot.addEventListener('click', select);
      return card;
    });

    const layout = () => {
      const mobile = window.innerWidth <= 750;
      const narrow = window.innerWidth <= 410;
      const space = mobile ? (narrow ? 145 : 163) : Math.min(window.innerWidth * .23, 330);

      cards.forEach((card, index) => {
        const distance = wrapDist(index, position);
        const amount = Math.abs(distance);
        const opacity = Math.max(0, Math.min(1, (3.48 - amount) / .52));
        if (opacity <= 0) {
          if (card.dataset.hiddenCard !== '1') {
            card.style.visibility = 'hidden';
            card.style.opacity = '0';
            card.style.pointerEvents = 'none';
            card.setAttribute('aria-hidden', 'true');
            card.dataset.hiddenCard = '1';
          }
          return;
        }
        if (card.dataset.hiddenCard === '1') {
          card.style.visibility = 'visible';
          card.dataset.hiddenCard = '0';
        }
        card.style.zIndex = String(10 - Math.round(amount));
        card.style.opacity = String(opacity * (amount < .65 ? .82 : 1));
        card.style.pointerEvents = amount < .65 || amount > 3.4 ? 'none' : 'auto';
        card.style.transform = `translate3d(calc(-50% + ${distance * space}px), calc(-50% + ${Math.max(0, amount - 1) * 15}px), 0) rotateY(${distance < 0 ? Math.min(amount * 9, 25) : -Math.min(amount * 9, 25)}deg) scale(${amount >= 2 ? 1 - (Math.min(amount, 3) - 1) * .09 : 1})`;
        card.setAttribute('aria-hidden', String(amount > 3.4 || amount < .65));
      });
    };

    if (brandLogo && brandLink) {
      brandLogo.addEventListener('error', () => brandLink.classList.add('is-logo-error'));
    }

    const render = () => {
      const slide = slides[active];
      [...dotsNode.children].forEach((dot, index) => dot.classList.toggle('active', index === active));
      screen.scrollTop = 0;
      screen.innerHTML = slide.screenshot
        ? `<img class="bs-reveal-screenshot" src="${slide.screenshot}" alt="Full mobile website screenshot for ${slide.label}" loading="eager" decoding="async" draggable="false">`
        : '<div class="bs-reveal-screenshot-placeholder">Store screenshot<br>coming soon</div>';
      phone.classList.toggle('has-scrollable-preview', Boolean(slide.screenshot));

      if (brandLink && brandLogo && brandWordmark) {
        brandLink.classList.remove('is-logo-error');
        brandWordmark.textContent = slide.brand || slide.label;
        if (slide.logo) {
          brandLogo.src = slide.logo;
          brandLogo.alt = `${slide.brand || slide.label} logo`;
        } else {
          brandLink.classList.add('is-logo-error');
          brandLogo.removeAttribute('src');
        }
        if (slide.url) {
          brandLink.href = slide.url;
          brandLink.target = '_blank';
          brandLink.rel = 'noopener noreferrer';
          brandLink.classList.remove('is-unlinked');
          brandLink.setAttribute('aria-label', `Visit ${slide.brand || slide.label} website`);
        } else {
          brandLink.removeAttribute('href');
          brandLink.removeAttribute('target');
          brandLink.removeAttribute('rel');
          brandLink.classList.add('is-unlinked');
          brandLink.setAttribute('aria-label', `${slide.brand || slide.label} preview`);
        }
      }
    };

    const update = () => {
      const next = ((Math.round(position) % slides.length) + slides.length) % slides.length;
      if (next !== active) {
        active = next;
        render();
      }
    };

    const ease = (value) => value < .5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;

    const tick = (time) => {
      if (!showcaseVisible || document.hidden || reducedQuery.matches || ((hoverPaused || userPaused) && !tween)) {
        animationFrame = 0;
        lastFrame = 0;
        return;
      }
      if (!lastFrame) lastFrame = time;
      const delta = Math.min((time - lastFrame) / 1000, .05);
      lastFrame = time;
      if (tween) {
        const progress = Math.min(1, (time - tween.start) / tween.duration);
        position = tween.from + (tween.to - tween.from) * ease(progress);
        if (progress === 1) tween = null;
        update();
        layout();
      } else if (!hoverPaused && !userPaused) {
        position += .235 * delta;
        update();
        layout();
      }
      animationFrame = requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (!animationFrame && showcaseVisible && !document.hidden && !reducedQuery.matches && ((!hoverPaused && !userPaused) || tween)) {
        animationFrame = requestAnimationFrame(tick);
      }
    };

    const setUserPaused = (nextPaused, fromScreen = false) => {
      if (fromScreen) {
        pausedByScreen = Boolean(nextPaused);
      } else {
        manualPaused = Boolean(nextPaused);
        if (!nextPaused) pausedByScreen = false;
      }
      const computedPaused = manualPaused || pausedByScreen;
      if (userPaused === computedPaused) return;
      userPaused = computedPaused;
      if (pauseButton) {
        pauseButton.setAttribute('aria-pressed', String(userPaused));
        pauseButton.setAttribute('aria-label', userPaused ? 'Resume slider' : 'Pause slider');
      }
      if (!userPaused) {
        lastFrame = 0;
        startAnimation();
      }
    };

    revealShowcase.querySelector('.bs-reveal-prev').addEventListener('click', () => goTo(position - 1));
    revealShowcase.querySelector('.bs-reveal-next').addEventListener('click', () => goTo(position + 1));
    if (pauseButton) {
      pauseButton.addEventListener('click', () => setUserPaused(!userPaused));
    }

    stage.addEventListener('pointerdown', (event) => {
      if (event.target instanceof Element && event.target.closest('.bs-reveal-screen, .bs-reveal-brand-link')) return;
      if (event.pointerType !== 'mouse' || event.button === 0) startX = event.clientX;
    });
    stage.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) > 42) goTo(position + (delta < 0 ? 1 : -1));
      startX = null;
    });
    stage.addEventListener('pointercancel', () => { startX = null; });

    const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const handleMouseOutResume = (event, relatedWrap) => {
      if (relatedWrap && event.relatedTarget instanceof Node && relatedWrap.contains(event.relatedTarget)) return;
      hoverPaused = false;
      if (pausedByScreen) setUserPaused(false, true);
      lastFrame = 0;
      startAnimation();
    };

    phone.addEventListener('mouseenter', () => { hoverPaused = true; });
    phone.addEventListener('mouseleave', (event) => handleMouseOutResume(event, brandLink));
    if (brandLink) {
      brandLink.addEventListener('mouseenter', () => { hoverPaused = true; });
      brandLink.addEventListener('mouseleave', (event) => handleMouseOutResume(event, phone));
    }
    const phoneInner = revealShowcase.querySelector('.bs-reveal-phone-inner');
    const hideScrollHint = () => phone.classList.add('is-scroll-hint-hidden');

    screen.addEventListener('touchstart', () => {
      setUserPaused(true, true);
      hideScrollHint();
    }, { passive: true });
    screen.addEventListener('pointerdown', hideScrollHint, { passive: true });
    if (phoneInner) phoneInner.addEventListener('pointerdown', hideScrollHint, { passive: true });
    screen.addEventListener('scroll', () => {
      if (screen.scrollTop > 4) {
        hideScrollHint();
        if (!fineHoverQuery.matches || phone.matches(':hover')) {
          setUserPaused(true, true);
        }
      }
    }, { passive: true });

    let lastLayoutWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastLayoutWidth) return;
      lastLayoutWidth = window.innerWidth;
      layout();
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        showcaseVisible = entry.isIntersecting;
        if (showcaseVisible) startAnimation();
      }, { rootMargin: '80px 0px', threshold: 0 }).observe(revealShowcase);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && showcaseVisible) startAnimation();
    });

    layout();
    render();
    startAnimation();
  })();
