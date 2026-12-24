  (() => {
    'use strict';
    const section = document.getElementById('results');
    if (!section || section.dataset.testiInit === '1') return;
    section.dataset.testiInit = '1';

    // Top 10 Verified Shopify Partner Directory Client Reviews
    const testimonialsData = [
      {
        client: 'Raj Gharana Metals',
        initials: 'RG',
        tags: ['Performance Marketing', 'CRO', 'UGC'],
        visualType: 'marketing',
        metricBadge: '+300% Growth',
        metricSub: '3 Months',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: '300% growth for RajGharanMetals in just 3 months',
        review: 'We are incredibly grateful to Blueslag Technologies for driving an outstanding 300% growth for RajGharanMetals in just 3 months through their Meta advertising expertise. Their mastery in performance marketing, UGC, CRO optimization, and social media management has been a game-changer.'
      },
      {
        client: 'Tavixa',
        initials: 'TX',
        tags: ['Shopify Development', 'Performance Marketing'],
        visualType: 'marketing',
        metricBadge: '',
        metricSub: 'Solid ROAS',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'consistent growth and solid ROAS',
        review: 'Blueslag has been instrumental in taking Tavixa from concept to a fully scaling brand. … Their combined approach—building a high-converting store first and driving targeted traffic second—has delivered consistent growth and solid ROAS.'
      },
      {
        client: 'SILICOMOLDS',
        initials: 'SM',
        tags: ['Performance Marketing', 'UGC Production'],
        visualType: 'marketing',
        metricBadge: '',
        metricSub: 'Ad Funnels',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'high-converting ad funnels that delivered immediate, measurable results',
        review: 'Before partnering with them, scaling our ad campaigns while maintaining profitability was a constant challenge. Blueslag took full control of our paid acquisition strategy and structured high-converting ad funnels that delivered immediate, measurable results.'
      },
      {
        client: 'Raichura Organic Farm',
        initials: 'RO',
        tags: ['Performance Marketing', 'CRO', 'UGC'],
        visualType: 'marketing',
        metricBadge: '',
        metricSub: 'Meta + CRO',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'truly elevated our brand’s performance',
        review: 'Working with Blueslag Technologies has been an incredible experience! Their expertise in UGC ads, Conversion Rate Optimization (CRO), Social Media Management, and Performance Marketing (Meta Ads) has truly elevated our brand’s performance.'
      },
      {
        client: 'Global Swanky',
        initials: 'GS',
        tags: ['Shopify Redesign', 'CRO'],
        visualType: 'cro',
        metricBadge: '',
        metricSub: 'CRO Redesign',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'modern and high-converting eCommerce brand',
        review: 'Blueslag Technologies completely transformed our Shopify store, Global Swanky, into a modern and high-converting eCommerce brand. … We are extremely satisfied with the results and have seen a noticeable improvement in engagement and overall store performance.'
      },
      {
        client: 'Celebrity Watches',
        initials: 'CW',
        tags: ['CRO', 'Social Media Marketing'],
        visualType: 'cro',
        metricBadge: '',
        metricSub: 'CRO + Social',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'delivered outstanding results',
        review: 'I initially hired Blueslag for CRO (Conversion Rate Optimization) services, and they delivered outstanding results. Impressed by their expertise and professionalism, I later entrusted them with my social media marketing as well. Once again, they exceeded expectations, providing excellent results and helping grow my online presence.'
      },
      {
        client: 'Bamboo India',
        initials: 'BI',
        tags: ['Shopify Development', 'Store Rebuild'],
        visualType: 'shopify',
        metricBadge: '',
        metricSub: 'Store Rebuild',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'complete customer journey from product discovery to checkout',
        review: 'Requirement gathering, execution and support everything is excellent. They improved the complete customer journey from product discovery to checkout and helped us unlock better online growth opportunities.'
      },
      {
        client: 'SVGH Health Care',
        initials: 'SV',
        tags: ['Shopify Development', 'Client Support'],
        visualType: 'shopify',
        metricBadge: '',
        metricSub: 'Custom Build',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'supportive and solution-oriented',
        review: 'Throughout the project, communication was smooth, responses were prompt, and the team was always supportive and solution-oriented. Their attention to detail and willingness to go the extra mile made the entire development process very comfortable for us.'
      },
      {
        client: 'The Porwal Shop',
        initials: 'PS',
        tags: ['Shopify Development', 'UI/UX Design'],
        visualType: 'shopify',
        metricBadge: '',
        metricSub: 'Responsive UX',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'clean UI/UX to smooth navigation and mobile responsiveness',
        review: 'They focused on every detail — from clean UI/UX to smooth navigation and mobile responsiveness — ensuring a seamless shopping experience for our customers. The store looks highly professional and is optimized for conversions, which has positively impacted our online presence.'
      },
      {
        client: 'Fommy',
        initials: 'FM',
        tags: ['Shopify Development', 'Client Communication'],
        visualType: 'shopify',
        metricBadge: '',
        metricSub: 'Rated 10/10',
        rating: 5,
        quality: '5/5',
        communication: '5/5',
        highlight: 'Absolutely recommend! 10/10',
        review: 'Everything has been done how i asked for it. They were highly professional and the communication with them was easy and effective. Absolutely recommend! 10/10'
      }
    ];

    const CLONE_COUNT = 2;
    const AUTOPLAY_DELAY = 5500;
    const TRANSITION_MS = 650;

    const carousel = section.querySelector('.bs-testi-carousel');
    const viewport = section.querySelector('.bs-testi-viewport');
    const track = section.querySelector('.bs-testi-track');
    const prevBtn = section.querySelector('.bs-testi-arrow--prev');
    const nextBtn = section.querySelector('.bs-testi-arrow--next');
    const dotsWrap = section.querySelector('.bs-testi-dots');
    const playPauseBtn = section.querySelector('.bs-testi-playpause');
    const modal = document.getElementById('bs-testi-modal');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!carousel || !viewport || !track || !dotsWrap) return;
    if (!reducedQuery.matches) section.classList.add('bs-testi-anim-ready');

    const renderStarsSvg = () => {
      const wrap = document.createElement('div');
      wrap.className = 'bs-testi-stars';
      wrap.setAttribute('aria-label', '5 out of 5 stars');
      const starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z"/></svg>';
      wrap.innerHTML = starSvg.repeat(5);
      return wrap;
    };

    const getVisualMarkup = (item) => {
      if (item.visualType === 'marketing') {
        const badgeHtml = item.metricBadge
          ? `<rect x="70" y="6" width="66" height="18" rx="9" fill="#024977"/><text x="103" y="18" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="700" font-family="DM Sans, sans-serif">${item.metricBadge}</text>`
          : `<rect x="78" y="6" width="58" height="17" rx="8.5" fill="#e6f2fa"/><text x="107" y="17.5" text-anchor="middle" fill="#024977" font-size="7.2" font-weight="700" font-family="DM Sans, sans-serif">${item.metricSub}</text>`;
        return `<svg viewBox="0 0 142 96" fill="none" aria-hidden="true">
          ${badgeHtml}
          <rect x="10" y="60" width="14" height="24" rx="3" fill="#cfe2f0"/>
          <rect x="30" y="50" width="14" height="34" rx="3" fill="#b4d3e9"/>
          <rect x="50" y="42" width="14" height="42" rx="3" fill="#8ebddf"/>
          <rect x="70" y="32" width="14" height="52" rx="3" fill="#5da3d2"/>
          <rect x="90" y="24" width="14" height="60" rx="3" fill="#025b95"/>
          <rect x="110" y="16" width="14" height="68" rx="3" fill="#95BF47"/>
          <path d="M15 56 37 46 57 40 77 29 97 22 117 13" stroke="#024977" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="117" cy="13" r="3.2" fill="#95BF47" stroke="#fff" stroke-width="1.4"/>
        </svg>`;
      }
      if (item.visualType === 'cro') {
        return `<svg viewBox="0 0 142 96" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="126" height="80" rx="10" fill="#fff" stroke="#d9e5ef"/>
          <path d="M22 24h56l-10 14H32L22 24Z" fill="#025b95" opacity=".9"/>
          <path d="M34 42h32l-7 13H41l-7-13Z" fill="#5aa2d1"/>
          <path d="M43 59h14l-3 12h-8l-3-12Z" fill="#95BF47"/>
          <rect x="86" y="24" width="38" height="24" rx="6" fill="#eef6fc" stroke="#cfe2f0"/>
          <path d="M94 38c3-6 10-8 16-4l6-6m0 0h-5m5 0v5" stroke="#024977" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="86" y="54" width="38" height="22" rx="6" fill="#f3f9ec" stroke="#d9ecc4"/>
          <path d="M95 62h15l-1.5 6H97l-2-6Z" stroke="#5e8e3e" stroke-width="1.5" stroke-linejoin="round"/>
          <circle cx="99" cy="71" r="1.3" fill="#5e8e3e"/><circle cx="107" cy="71" r="1.3" fill="#5e8e3e"/>
        </svg>`;
      }
      return `<svg viewBox="0 0 142 96" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="126" height="80" rx="10" fill="#fff" stroke="#d9e5ef"/>
        <circle cx="18" cy="17" r="2.2" fill="#cbd5e1"/><circle cx="25" cy="17" r="2.2" fill="#cbd5e1"/><circle cx="32" cy="17" r="2.2" fill="#cbd5e1"/>
        <path d="M8 24h126" stroke="#edf2f7"/>
        <rect x="16" y="31" width="60" height="48" rx="6" fill="#f3f8fc"/>
        <rect x="22" y="38" width="34" height="5" rx="2.5" fill="#024977"/>
        <rect x="22" y="47" width="44" height="4" rx="2" fill="#bdd6e8"/>
        <rect x="22" y="55" width="32" height="4" rx="2" fill="#d3e3f0"/>
        <rect x="22" y="64" width="28" height="9" rx="4.5" fill="#95BF47"/>
        <rect x="82" y="31" width="44" height="48" rx="6" fill="#f8fafc" stroke="#e2ebf3"/>
        <path d="M95 49c0-3 2-5 4.5-5s4.5 2 4.5 5" fill="none" stroke="#5e8e3e" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M91 50h22l1.8 18H89.2L91 50Z" fill="#95BF47"/>
        <path d="M101 56c-.4-.2-1-.3-1.6-.3-1 0-1.6.5-1.6 1.1 0 1.5 3.1 1 3.1 3.3 0 1.6-1.1 2.6-2.9 2.6-1 0-1.8-.3-2.3-.6l.4-1.4c.5.3 1.2.5 1.8.5.8 0 1.3-.3 1.3-1 0-1.5-3.1-1-3.1-3.3 0-1.5 1.1-2.6 2.9-2.6.8 0 1.5.2 2 .4l-.1 1.3Z" fill="#fff"/>
      </svg>`;
    };

    const appendHighlightedQuote = (target, text, phrase) => {
      target.replaceChildren();
      if (!phrase) {
        target.textContent = text;
        return;
      }
      const idx = text.indexOf(phrase);
      if (idx === -1) {
        target.textContent = text;
        return;
      }
      if (idx > 0) target.append(document.createTextNode(text.slice(0, idx)));
      const span = document.createElement('span');
      span.className = 'bs-testi-hl';
      span.textContent = phrase;
      target.append(span);
      const after = text.slice(idx + phrase.length);
      if (after) target.append(document.createTextNode(after));
    };

    const buildSlideNode = (item, realIndex, isClone) => {
      const card = document.createElement('article');
      card.className = 'bs-testi-slide';
      card.dataset.realIndex = String(realIndex);
      if (isClone) {
        card.dataset.clone = '1';
        card.setAttribute('aria-hidden', 'true');
      } else {
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', 'slide');
        card.setAttribute('aria-label', `${realIndex + 1} of ${testimonialsData.length}: ${item.client}`);
      }

      const top = document.createElement('div');
      top.className = 'bs-testi-card-top';
      const brand = document.createElement('div');
      brand.className = 'bs-testi-brand';
      const avatar = document.createElement('div');
      avatar.className = 'bs-testi-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = item.initials;

      const meta = document.createElement('div');
      meta.className = 'bs-testi-brand-meta';
      const nameEl = document.createElement('h3');
      nameEl.className = 'bs-testi-client-name';
      nameEl.textContent = item.client;
      const tags = document.createElement('div');
      tags.className = 'bs-testi-tags';
      item.tags.forEach((tag) => {
        const chip = document.createElement('span');
        chip.className = 'bs-testi-tag';
        chip.textContent = tag;
        tags.append(chip);
      });
      meta.append(nameEl, tags);
      brand.append(avatar, meta);
      top.append(brand, renderStarsSvg());

      const body = document.createElement('div');
      body.className = 'bs-testi-body';
      const quoteCol = document.createElement('div');
      quoteCol.className = 'bs-testi-quote-col';

      const quoteMark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      quoteMark.setAttribute('viewBox', '0 0 28 20');
      quoteMark.setAttribute('class', 'bs-testi-quote-mark');
      quoteMark.setAttribute('aria-hidden', 'true');
      quoteMark.innerHTML = '<path fill="currentColor" d="M11.6 19.2H.8V11.6C.8 5.2 4.4 1.3 10.6.4l1.2 3.1C8.3 4.3 6.8 6.4 6.5 9.8h5.1v9.4Zm15.6 0H16.4V11.6c0-6.4 3.6-10.3 9.8-11.2l1.2 3.1c-3.5.8-5 2.9-5.3 6.3h5.1v9.4Z"/>';

      const quoteEl = document.createElement('blockquote');
      quoteEl.className = 'bs-testi-quote';
      appendHighlightedQuote(quoteEl, `“${item.review}”`, item.highlight);

      quoteCol.append(quoteMark, quoteEl);

      if (item.review.length > 180) {
        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'bs-testi-readmore';
        readBtn.textContent = 'Read Full Review';
        readBtn.setAttribute('aria-label', `Read full review from ${item.client}`);
        if (isClone) {
          readBtn.tabIndex = -1;
          readBtn.setAttribute('aria-hidden', 'true');
        }
        readBtn.addEventListener('click', () => openReviewModal(item, readBtn));
        quoteCol.append(readBtn);
      }

      const visual = document.createElement('div');
      visual.className = 'bs-testi-visual';
      visual.setAttribute('aria-hidden', 'true');
      visual.innerHTML = getVisualMarkup(item);

      body.append(quoteCol, visual);

      const footer = document.createElement('div');
      footer.className = 'bs-testi-footer';
      footer.innerHTML = `
        <div class="bs-testi-metrics">
          <span class="bs-testi-metric">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>
            Quality of Work: <strong>${item.quality}</strong>
          </span>
          <span class="bs-testi-metric">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/></svg>
            Communication: <strong>${item.communication}</strong>
          </span>
        </div>
        <span class="bs-testi-verified">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
          Verified Review
        </span>
      `;

      card.append(top, body, footer);
      return card;
    };

    // Build infinite track: [last 2 clones] + [10 real slides] + [first 2 clones]
    const n = testimonialsData.length;
    for (let i = n - CLONE_COUNT; i < n; i++) {
      track.append(buildSlideNode(testimonialsData[i], i, true));
    }
    testimonialsData.forEach((item, index) => {
      track.append(buildSlideNode(item, index, false));
    });
    for (let i = 0; i < CLONE_COUNT; i++) {
      track.append(buildSlideNode(testimonialsData[i], i, true));
    }

    const slides = [...track.querySelectorAll('.bs-testi-slide')];
    const dots = testimonialsData.map((item, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'bs-testi-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Show review ${index + 1}: ${item.client}`);
      dot.setAttribute('aria-selected', String(index === 0));
      dot.addEventListener('click', () => {
        goToReal(index);
        resetAutoplay();
      });
      dotsWrap.append(dot);
      return dot;
    });

    // Layout & 0.3 + 1 + 0.3 proportions math
    let trackIndex = CLONE_COUNT;
    let currentReal = 0;
    let viewportWidth = 0;
    let cardWidth = 870;
    let gap = 24;
    let stepSize = 894;
    let isAnimating = false;
    let autoplayTimer = 0;
    let userPaused = false;
    let hoverPaused = false;
    let focusPaused = false;
    let visible = false;
    let modalOpen = false;
    let dragging = false;
    let dragMoved = false;
    let startX = 0;
    let currentDragX = 0;
    let pointerId = null;

    const getVisibleConfig = (w) => {
      if (w <= 760) return { visibleSlides: 1.1, slideGap: 12 };
      if (w <= 1024) return { visibleSlides: 1.3, slideGap: 16 };
      return { visibleSlides: 1.6, slideGap: 24 };
    };

    const translateForIndex = (idx) => {
      const centerViewport = viewportWidth * 0.5;
      const centerCard = idx * stepSize + cardWidth * 0.5;
      return centerViewport - centerCard;
    };

    const setTrackX = (x, instant) => {
      track.classList.toggle('is-instant', instant || reducedQuery.matches);
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    const updateActiveUi = (realIdx) => {
      currentReal = ((realIdx % n) + n) % n;
      slides.forEach((slide) => {
        const match = Number(slide.dataset.realIndex) === currentReal;
        slide.classList.toggle('is-active', match);
      });
      dots.forEach((dot, idx) => {
        const active = idx === currentReal;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    };

    const measure = () => {
      const w = viewport.clientWidth;
      if (!w) return;
      viewportWidth = w;
      const cfg = getVisibleConfig(w);
      gap = cfg.slideGap;
      cardWidth = Math.max(240, (w - 2 * gap) / cfg.visibleSlides);
      stepSize = cardWidth + gap;
      section.style.setProperty('--testi-gap', `${gap}px`);
      section.style.setProperty('--testi-card-w', `${cardWidth}px`);
      setTrackX(translateForIndex(trackIndex), true);
    };

    const goToTrackIndex = (nextTrackIndex) => {
      if (reducedQuery.matches) {
        trackIndex = CLONE_COUNT + (((nextTrackIndex - CLONE_COUNT) % n + n) % n);
        updateActiveUi(trackIndex - CLONE_COUNT);
        setTrackX(translateForIndex(trackIndex), true);
        return;
      }
      isAnimating = true;
      trackIndex = nextTrackIndex;
      updateActiveUi(trackIndex - CLONE_COUNT);
      setTrackX(translateForIndex(trackIndex), false);
    };

    const goToReal = (targetReal) => {
      const normalized = ((targetReal % n) + n) % n;
      goToTrackIndex(CLONE_COUNT + normalized);
    };

    const stepNext = () => {
      if (trackIndex >= CLONE_COUNT + n) return;
      goToTrackIndex(trackIndex + 1);
    };

    const stepPrev = () => {
      if (trackIndex <= 1) return;
      goToTrackIndex(trackIndex - 1);
    };

    track.addEventListener('transitionend', (event) => {
      if (event.target !== track || event.propertyName !== 'transform') return;
      isAnimating = false;
      let wrapped = false;
      if (trackIndex >= CLONE_COUNT + n) {
        trackIndex -= n;
        wrapped = true;
      } else if (trackIndex < CLONE_COUNT) {
        trackIndex += n;
        wrapped = true;
      }
      if (wrapped) {
        setTrackX(translateForIndex(trackIndex), true);
        void track.offsetHeight;
      }
    });

    // Autoplay & Pausing
    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = 0;
      }
    };

    const canRunAutoplay = () => (
      !reducedQuery.matches &&
      visible &&
      !document.hidden &&
      !userPaused &&
      !hoverPaused &&
      !focusPaused &&
      !modalOpen &&
      !dragging
    );

    const syncAutoplay = () => {
      stopAutoplay();
      if (!canRunAutoplay()) return;
      autoplayTimer = setInterval(() => {
        if (canRunAutoplay()) stepNext();
      }, AUTOPLAY_DELAY);
    };

    const resetAutoplay = () => {
      stopAutoplay();
      syncAutoplay();
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { stepPrev(); resetAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { stepNext(); resetAutoplay(); });

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        playPauseBtn.setAttribute('aria-pressed', String(userPaused));
        playPauseBtn.setAttribute('aria-label', userPaused ? 'Resume testimonials autoplay' : 'Pause testimonials autoplay');
        syncAutoplay();
      });
    }

    // Hover & Focus pause
    carousel.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hoverPaused = true;
      stopAutoplay();
    });
    carousel.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      hoverPaused = false;
      syncAutoplay();
    });
    carousel.addEventListener('focusin', () => {
      focusPaused = true;
      stopAutoplay();
    });
    carousel.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && carousel.contains(event.relatedTarget)) return;
      focusPaused = false;
      syncAutoplay();
    });

    // Pointer Drag & Touch Swipe
    viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest('button, a')) return;
      if (isAnimating) {
        isAnimating = false;
      }
      dragging = true;
      dragMoved = false;
      pointerId = event.pointerId;
      startX = event.clientX;
      currentDragX = 0;
      stopAutoplay();
      track.classList.add('is-instant');
    });

    viewport.addEventListener('pointermove', (event) => {
      if (!dragging || event.pointerId !== pointerId) return;
      currentDragX = event.clientX - startX;
      if (!dragMoved && Math.abs(currentDragX) > 6) {
        dragMoved = true;
        viewport.classList.add('is-dragging');
        if (event.pointerType === 'mouse' && !viewport.hasPointerCapture(event.pointerId)) {
          try { viewport.setPointerCapture(event.pointerId); } catch (_) {}
        }
      }
      if (!dragMoved) return;
      setTrackX(translateForIndex(trackIndex) + currentDragX, true);
    });

    const releaseDrag = (event) => {
      if (!dragging || (event && event.pointerId !== pointerId)) return;
      dragging = false;
      pointerId = null;
      viewport.classList.remove('is-dragging');
      track.classList.remove('is-instant');

      const threshold = Math.min(72, cardWidth * 0.16);
      if (dragMoved && currentDragX < -threshold) {
        stepNext();
      } else if (dragMoved && currentDragX > threshold) {
        stepPrev();
      } else {
        setTrackX(translateForIndex(trackIndex), false);
      }
      dragMoved = false;
      currentDragX = 0;
      syncAutoplay();
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => viewport.addEventListener(ev, releaseDrag));

    // Keyboard Arrow navigation
    viewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepNext();
        resetAutoplay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPrev();
        resetAutoplay();
      }
    });

    // Accessible Full Review Modal
    let modalLastTrigger = null;
    let modalCloseTimer = 0;
    const modalCloseBtn = modal ? modal.querySelector('.bs-testi-modal-close') : null;
    const modalAvatar = modal ? modal.querySelector('[data-modal-avatar]') : null;
    const modalName = modal ? modal.querySelector('[data-modal-name]') : null;
    const modalTags = modal ? modal.querySelector('[data-modal-tags]') : null;
    const modalQuote = modal ? modal.querySelector('[data-modal-quote]') : null;
    const modalQuality = modal ? modal.querySelector('[data-modal-quality]') : null;
    const modalComm = modal ? modal.querySelector('[data-modal-comm]') : null;

    function openReviewModal(item, trigger) {
      if (!modal) return;
      clearTimeout(modalCloseTimer);
      modalOpen = true;
      modalLastTrigger = trigger || document.activeElement;
      stopAutoplay();

      if (document.body) { const portal = (document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }))); if (modal.parentElement !== portal) portal.append(modal); }
      if (modalAvatar) modalAvatar.textContent = item.initials;
      if (modalName) modalName.textContent = item.client;
      if (modalTags) {
        modalTags.replaceChildren();
        item.tags.forEach((tag) => {
          const chip = document.createElement('span');
          chip.className = 'bs-testi-tag';
          chip.textContent = tag;
          modalTags.append(chip);
        });
      }
      if (modalQuote) appendHighlightedQuote(modalQuote, `“${item.review}”`, item.highlight);
      if (modalQuality) modalQuality.textContent = item.quality;
      if (modalComm) modalComm.textContent = item.communication;

      modal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('is-open'));
      if (modalCloseBtn) modalCloseBtn.focus({ preventScroll: true });
    }

    const closeReviewModal = () => {
      if (!modal) return;
      modal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      clearTimeout(modalCloseTimer);
      const done = () => {
        modal.hidden = true;
        modalOpen = false;
        if (modalLastTrigger && typeof modalLastTrigger.focus === 'function') {
          modalLastTrigger.focus({ preventScroll: true });
        }
        syncAutoplay();
      };
      if (reducedQuery.matches) done();
      else modalCloseTimer = setTimeout(done, 230);
    };

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeReviewModal);
    if (modal) {
      modal.addEventListener('click', (event) => {
        if (event.target === modal) closeReviewModal();
      });
      modal.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeReviewModal();
        }
      });
    }

    // Resize, Visibility & Viewport Observers
    let lastMeasureW = 0;
    const handleResize = () => {
      if (viewport.clientWidth === lastMeasureW) return;
      lastMeasureW = viewport.clientWidth;
      measure();
    };
    if ('ResizeObserver' in window) new ResizeObserver(handleResize).observe(viewport);
    else window.addEventListener('resize', handleResize, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) section.classList.add('is-testi-entered');
        syncAutoplay();
      }, { threshold: .12 }).observe(section);
    } else {
      visible = true;
      section.classList.add('is-testi-entered');
    }

    document.addEventListener('visibilitychange', syncAutoplay);

    updateActiveUi(0);
    measure();
    syncAutoplay();
  })();
