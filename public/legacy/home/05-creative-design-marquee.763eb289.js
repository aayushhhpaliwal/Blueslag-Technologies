  (() => {
    'use strict';
    const pcmViewport = document.querySelector('[data-pcm-carousel]');
    if (!pcmViewport) return;

    // Editable creative marquee reel videos (9:16 portrait videoUrl)
    const pcmReels = [
      {
        title: 'Brand Motion',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/260ab1fd724d45f3b0d19b13049bcf8c.mp4'
      },
      {
        title: 'Campaign Story',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/3a203e5b8ae64fb78c800a2330a20772.mp4'
      },
      {
        title: 'Social Cut',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/64981848518b47c4bf3ded34d80b676c.mp4'
      },
      {
        title: 'Visual Identity',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/a460bd3bc5584617805708182741b137.mp4'
      },
      {
        title: 'Product Reel',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/a7adc4fbf4154c2789e8538ed3b6bdeb.mp4'
      },
      {
        title: 'Studio Edit',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/4b10d03fb36944448126b104f350632b.mp4'
      },
      {
        title: 'Launch Teaser',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/20915f60d453475f9a902481158e9aa0.mp4'
      },
      {
        title: 'Creative Sprint',
        videoUrl: 'https://cdn.shopify.com/videos/c/o/v/a6902ec91c6a4093b7958337fe219d12.mp4'
      }
    ];

    const stage = pcmViewport.querySelector('[data-pcm-stage]');
    const section = pcmViewport.closest('.pcm-section');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const CENTER_AUTOPLAY_COUNT = 3;

    const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    const PAUSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
    const MUTED_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>';
    const SOUND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';

    let width = 0;
    let baseWidth = 205;
    let baseHeight = 364;
    let gap = 16;
    let radius = 5;
    let lift = 285;
    let speed = 38;
    let cards = [];
    let progress = 0;
    let lastTime = 0;
    let dragging = false;
    let movedDuringDrag = false;
    let downCard = null;
    let hoveredCard = null;
    let playingCard = null;
    let visible = false;
    let nearViewport = false;
    let frameId = 0;
    let startX = 0;
    let startProgress = 0;
    let pointerId = null;
    const cardMap = new WeakMap();

    const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const cssNumber = (name, fallback) => {
      const value = parseFloat(getComputedStyle(section).getPropertyValue(name));
      return Number.isFinite(value) ? value : fallback;
    };

    const hydrateCardVideo = (card) => {
      if (!card || card.hydrated || card.video.style.display === 'none') return;
      card.hydrated = true;
      card.video.preload = 'metadata';
      card.video.src = card.reel.videoUrl;
    };

    const safePlay = (card) => {
      hydrateCardVideo(card);
      const video = card.video;
      if (!video || video.style.display === 'none') return;
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {});
      }
    };

    const updateCardUi = (card) => {
      const isFocused = playingCard === card;
      const isMuted = card.video.muted;
      card.element.classList.toggle('is-playing-reel', isFocused);
      card.element.classList.toggle('is-center-reel', card.isCenter);
      card.element.classList.toggle('is-video-active', card.wantPlay);
      card.playBtn.innerHTML = isFocused ? PAUSE_SVG : PLAY_SVG;
      card.playBtn.setAttribute('aria-label', `${isFocused ? 'Pause' : 'Play'} ${card.reel.title}`);
      card.playBtn.setAttribute('aria-pressed', isFocused ? 'true' : 'false');
      card.muteBtn.innerHTML = isMuted ? MUTED_SVG : SOUND_SVG;
      card.muteBtn.setAttribute('aria-label', `${isMuted ? 'Unmute' : 'Mute'} ${card.reel.title}`);
      card.muteBtn.setAttribute('aria-pressed', isMuted ? 'false' : 'true');
      card.badgeLabel.textContent = isFocused ? 'Playing' : 'Reel';
    };

    const muteAllExcept = (activeCard) => {
      cards.forEach((card) => {
        if (card !== activeCard && !card.video.muted) {
          card.video.muted = true;
          updateCardUi(card);
        }
      });
    };

    const syncPlayback = () => {
      const canDisplay = visible && !document.hidden;
      let c0 = null;
      let c1 = null;
      let c2 = null;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (!card.inStage) continue;
        if (!c0 || Math.abs(card.distance) < Math.abs(c0.distance)) {
          c2 = c1; c1 = c0; c0 = card;
        } else if (!c1 || Math.abs(card.distance) < Math.abs(c1.distance)) {
          c2 = c1; c1 = card;
        } else if (!c2 || Math.abs(card.distance) < Math.abs(c2.distance)) {
          c2 = card;
        }
      }

      cards.forEach((card) => {
        const isCenter = card === c0 || card === c1 || card === c2;
        const isFocused = playingCard === card;
        const nextWant = canDisplay && (playingCard ? isFocused : !reducedQuery.matches && isCenter);

        if (nearViewport && card.inStage) {
          hydrateCardVideo(card);
        }
        if (!nextWant && !card.video.muted) {
          card.video.muted = true;
        }
        if (nextWant !== card.wantPlay || isCenter !== card.isCenter) {
          card.wantPlay = nextWant;
          card.isCenter = isCenter;
          if (nextWant) {
            safePlay(card);
          } else if (!card.video.paused) {
            card.video.pause();
          }
          updateCardUi(card);
        }
      });
    };

    const togglePlayingCard = (card, unmuteOnPlay = false) => {
      if (playingCard === card) {
        playingCard = null;
        muteAllExcept(null);
      } else {
        playingCard = card;
        muteAllExcept(card);
        if (unmuteOnPlay) card.video.muted = false;
        card.wantPlay = true;
        safePlay(card);
      }
      syncPlayback();
    };

    const shape = (distance) => {
      const arcRadius = Math.max(radius - 4.35, 1.65);
      const normalized = clamp(Math.abs(distance) / arcRadius, 0, 1);
      const curve = 1 - Math.sqrt(Math.max(0, 1 - normalized * normalized));
      return {
        scale: 1 + .68 * curve,
        rise: lift * curve,
        rotation: -Math.sign(distance) * 34 * Math.asin(normalized) / (Math.PI / 2),
        depth: -115 * curve
      };
    };

    const positionAt = (distance) => {
      if (!distance) return 0;
      const sign = Math.sign(distance);
      const steps = Math.ceil(Math.abs(distance) * 8);
      const step = distance / steps;
      let total = 0;
      for (let index = 0; index < steps; index++) {
        const a = index * step;
        const b = (index + 1) * step;
        total += Math.abs(step) * (baseWidth * (shape(a).scale + shape(b).scale) * .5 + gap);
      }
      return sign * total;
    };

    const render = () => {
      if (!width || !cards.length) return;
      const count = cards.length;
      const half = count / 2;
      const centerX = width * .5;
      const centerY = pcmViewport.clientHeight * .7;

      cards.forEach((card, slot) => {
        const distance = mod(slot - progress + half, count) - half;
        const form = shape(distance);
        const x = positionAt(distance);
        const inStage = Math.abs(x) < width / 2 + baseWidth * 2;

        card.distance = distance;
        card.inStage = inStage;
        if (!inStage) {
          if (!card.hidden) {
            card.element.style.visibility = 'hidden';
            card.hidden = true;
          }
          return;
        }
        if (card.hidden) {
          card.element.style.visibility = 'visible';
          card.hidden = false;
        }
        card.element.style.transform = `translate3d(${centerX + x - baseWidth / 2}px, ${centerY - baseHeight / 2 - form.rise}px, ${form.depth}px) rotateY(${form.rotation}deg) scale(${form.scale})`;
        card.element.style.zIndex = String(100 - Math.round(Math.abs(distance)));
      });

      syncPlayback();
    };

    const build = (minCount) => {
      stage.replaceChildren();
      cards = [];
      hoveredCard = null;
      playingCard = null;

      const count = Math.ceil(minCount / pcmReels.length) * pcmReels.length;
      const fragment = document.createDocumentFragment();

      for (let index = 0; index < count; index++) {
        const reel = pcmReels[index % pcmReels.length];
        const element = document.createElement('div');
        const video = document.createElement('video');
        const badge = document.createElement('div');
        const dot = document.createElement('span');
        const badgeLabel = document.createElement('span');
        const controls = document.createElement('div');
        const playBtn = document.createElement('button');
        const titleEl = document.createElement('span');
        const muteBtn = document.createElement('button');

        element.className = 'pcm-card';
        element.dataset.pcmSlot = String(index);

        video.className = 'pcm-reel-video';
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'none';
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');

        badge.className = 'pcm-reel-badge';
        dot.className = 'pcm-reel-dot';
        badgeLabel.textContent = 'Reel';
        badge.append(dot, badgeLabel);

        controls.className = 'pcm-reel-controls';
        playBtn.type = 'button';
        playBtn.className = 'pcm-reel-btn pcm-reel-play';
        titleEl.className = 'pcm-reel-title';
        titleEl.textContent = reel.title;
        muteBtn.type = 'button';
        muteBtn.className = 'pcm-reel-btn pcm-reel-mute';
        controls.append(playBtn, titleEl, muteBtn);

        element.append(video, badge, controls);
        fragment.append(element);

        const card = {
          element,
          video,
          badgeLabel,
          playBtn,
          muteBtn,
          reel,
          distance: 0,
          inStage: false,
          hidden: false,
          hydrated: false,
          isCenter: false,
          wantPlay: false
        };
        cardMap.set(element, card);
        updateCardUi(card);

        video.addEventListener('loadeddata', () => {
          if (card.wantPlay && video.paused) safePlay(card);
        });
        video.addEventListener('error', () => {
          video.style.display = 'none';
        });

        element.addEventListener('pointerenter', (event) => {
          if (event.pointerType === 'touch') return;
          hoveredCard = card;
        });
        element.addEventListener('pointerleave', (event) => {
          if (event.pointerType === 'touch') return;
          if (hoveredCard === card) hoveredCard = null;
        });

        playBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          togglePlayingCard(card, false);
        });

        muteBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          const willUnmute = video.muted;
          if (willUnmute) {
            muteAllExcept(card);
            video.muted = false;
            playingCard = card;
            card.wantPlay = true;
            safePlay(card);
          } else {
            video.muted = true;
          }
          syncPlayback();
          updateCardUi(card);
        });

        cards.push(card);
      }
      stage.append(fragment);
    };

    const measure = () => {
      const nextWidth = pcmViewport.clientWidth;
      if (!nextWidth || nextWidth === width) return;
      width = nextWidth;
      baseWidth = cssNumber('--pcm-card-width', 205);
      baseHeight = cssNumber('--pcm-card-height', 364);
      gap = cssNumber('--pcm-card-gap', 16);

      const mobile = width <= 600;
      const tablet = width <= 900;
      lift = mobile ? 170 : tablet ? 225 : 285;
      speed = mobile ? 24 : 38;
      radius = Math.max(3, Math.ceil(width / (2 * (baseWidth + gap))) + 3);

      const minCount = radius * 2 + 5;
      const requiredCount = Math.ceil(minCount / pcmReels.length) * pcmReels.length;
      if (requiredCount !== cards.length) build(minCount);
      render();
    };

    const animate = (time) => {
      if (!visible || document.hidden || reducedQuery.matches) {
        frameId = 0;
        lastTime = 0;
        syncPlayback();
        return;
      }
      const delta = lastTime ? Math.min(time - lastTime, 50) : 0;
      lastTime = time;
      if (!dragging && !hoveredCard && !playingCard) {
        progress -= (speed * delta / 1000) / (baseWidth + gap);
        render();
      }
      frameId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!frameId && visible && !document.hidden && !reducedQuery.matches) {
        frameId = requestAnimationFrame(animate);
      }
    };

    pcmViewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target.closest('.pcm-reel-btn')) return;
      dragging = true;
      movedDuringDrag = false;
      const cardEl = event.target.closest('.pcm-card');
      downCard = cardEl ? cardMap.get(cardEl) || null : null;
      pointerId = event.pointerId;
      startX = event.clientX;
      startProgress = progress;
    });
    pcmViewport.addEventListener('pointermove', (event) => {
      if (!dragging || event.pointerId !== pointerId) return;
      const deltaX = event.clientX - startX;
      if (!movedDuringDrag && Math.abs(deltaX) > 6) {
        movedDuringDrag = true;
        pcmViewport.classList.add('is-dragging');
        if (event.pointerType === 'mouse' && !pcmViewport.hasPointerCapture(event.pointerId)) {
          try { pcmViewport.setPointerCapture(event.pointerId); } catch (_) {}
        }
      }
      if (!movedDuringDrag) return;
      progress = startProgress - deltaX / (baseWidth + gap);
      render();
    });
    const release = (event) => {
      if (!dragging || (event && event.pointerId !== pointerId)) return;
      const clickedCard = !movedDuringDrag && event && event.type === 'pointerup' ? downCard : null;
      dragging = false;
      movedDuringDrag = false;
      downCard = null;
      pointerId = null;
      pcmViewport.classList.remove('is-dragging');
      if (clickedCard) togglePlayingCard(clickedCard, false);
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => pcmViewport.addEventListener(name, release));

    pcmViewport.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && playingCard) {
        playingCard = null;
        muteAllExcept(null);
        syncPlayback();
        return;
      }
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      progress += event.key === 'ArrowRight' ? .6 : -.6;
      render();
    });

    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(pcmViewport);
    else window.addEventListener('resize', measure, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        nearViewport = entries[0].isIntersecting;
        if (nearViewport) syncPlayback();
      }, { rootMargin: '600px 0px', threshold: 0 }).observe(pcmViewport);
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        syncPlayback();
        if (visible) startLoop();
      }, { threshold: .01 }).observe(pcmViewport);
    } else {
      nearViewport = true;
      visible = true;
    }
    document.addEventListener('visibilitychange', () => {
      syncPlayback();
      if (!document.hidden && visible) startLoop();
    });

    measure();
    startLoop();
  })();
