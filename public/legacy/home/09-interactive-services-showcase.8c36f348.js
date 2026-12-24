  (() => {
    'use strict';
    const serviceShowcase = document.getElementById('service-showcase');
    if (!serviceShowcase) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const serviceButtons = [...serviceShowcase.querySelectorAll('.showcase-service-button')];
    const preview = serviceShowcase.querySelector('.service-showcase-preview');
    const previewMedia = serviceShowcase.querySelector('.service-showcase-image');
    const previewImage = serviceShowcase.querySelector('[data-preview-image]');
    const previewDev = serviceShowcase.querySelector('[data-preview-dev]');
    const previewMeta = serviceShowcase.querySelector('[data-preview-meta]');
    const previewUgc = serviceShowcase.querySelector('[data-preview-ugc]');
    const previewSeo = serviceShowcase.querySelector('[data-preview-seo]');
    const previewSocial = serviceShowcase.querySelector('[data-preview-social]');

    const initDevPreview = (root) => {
      if (!root || root.dataset.bsDevInit === 'true') return;
      root.dataset.bsDevInit = 'true';
      const stage = root.querySelector('.bs-dev-stage');
      if (!stage) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
      let observer;
      let played = false;
      let frame = 0;
      let x = 0;
      let y = 0;
      let tx = 0;
      let ty = 0;
      const play = (replay = false) => {
        if (played && !replay) return;
        played = true;
        observer?.disconnect();
        root.classList.remove('bs-dev-pending', 'bs-dev-play');
        if (reduce.matches) return;
        void root.offsetWidth;
        root.classList.add('bs-dev-play');
      };
      root._bsDevPlay = play;
      root._bsDevReset = () => {
        root.classList.remove('bs-dev-play');
      };
      if (!reduce.matches && 'IntersectionObserver' in window) {
        root.classList.add('bs-dev-pending');
        observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= .35)) play();
        }, { threshold: .35 });
        observer.observe(root);
      } else {
        play();
      }
      const render = () => {
        x += (tx - x) * .13;
        y += (ty - y) * .13;
        stage.style.setProperty('--rx', `${-y * 4}deg`);
        stage.style.setProperty('--ry', `${x * 5}deg`);
        root.style.setProperty('--mx', `${50 + x * 25}%`);
        root.style.setProperty('--my', `${50 + y * 25}%`);
        if (Math.abs(tx - x) + Math.abs(ty - y) > .004) frame = requestAnimationFrame(render);
        else frame = 0;
      };
      const run = () => { if (!frame) frame = requestAnimationFrame(render); };
      root.addEventListener('pointermove', (event) => {
        if (!fine.matches || reduce.matches) return;
        const rect = root.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
        ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
        run();
      });
      root.addEventListener('pointerleave', () => { tx = 0; ty = 0; run(); });
      reduce.addEventListener?.('change', () => {
        if (reduce.matches) {
          play(true);
          cancelAnimationFrame(frame);
          frame = 0;
          x = 0;
          y = 0;
          tx = 0;
          ty = 0;
          stage.style.removeProperty('--rx');
          stage.style.removeProperty('--ry');
          root.style.removeProperty('--mx');
          root.style.removeProperty('--my');
        }
      });
    };

    const initMetaPreview = (root) => {
      if (!root || root.dataset.maReady === 'true') return;
      root.dataset.maReady = 'true';
      const config = { spend: 50000, revenue: 200000, orders: 200 };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fmt = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
      const stage = root.querySelector('.bs-meta-stage');
      if (!stage) return;
      const values = { ...config, roas: config.spend > 0 ? config.revenue / config.spend : 0 };
      const format = (k, v) => k === 'roas' ? v.toFixed(1) + '×' : k === 'orders' ? Math.round(v).toLocaleString('en-IN') : '₹' + fmt.format(Math.round(v));
      const els = [...root.querySelectorAll('[data-ma-count]')];
      const setFinalValues = () => els.forEach((el) => { el.textContent = format(el.dataset.maCount, values[el.dataset.maCount]); });
      setFinalValues();
      let started = false;
      let observer;
      let animFrame = 0;
      let clearTimer = 0;
      const stopMeta = () => {
        cancelAnimationFrame(animFrame);
        animFrame = 0;
        clearTimeout(clearTimer);
        clearTimer = 0;
        root.classList.remove('bs-meta-playing');
        setFinalValues();
      };
      root._bsMetaStop = stopMeta;
      const start = (replay = false) => {
        if (started && !replay) return;
        started = true;
        observer?.disconnect();
        cancelAnimationFrame(animFrame);
        animFrame = 0;
        clearTimeout(clearTimer);
        clearTimer = 0;
        root.classList.remove('bs-meta-pending', 'bs-meta-playing');
        if (reduced) {
          setFinalValues();
          return;
        }
        void root.offsetWidth;
        root.classList.add('bs-meta-playing');
        const t0 = performance.now();
        const tick = (t) => {
          let active = false;
          els.forEach((el) => {
            const k = el.dataset.maCount;
            const delay = k === 'orders' ? 1500 : 400;
            const p = Math.min(1, Math.max(0, (t - t0 - delay) / 1200));
            el.textContent = format(k, values[k] * (1 - Math.pow(1 - p, 3)));
            if (p < 1) active = true;
          });
          if (active) animFrame = requestAnimationFrame(tick);
          else animFrame = 0;
        };
        animFrame = requestAnimationFrame(tick);
        clearTimer = setTimeout(() => {
          root.classList.remove('bs-meta-playing');
          clearTimer = 0;
        }, 3000);
      };
      root._bsMetaPlay = start;
      if (!reduced && 'IntersectionObserver' in window) {
        root.classList.add('bs-meta-pending');
        observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) start();
        }, { threshold: .25 });
        observer.observe(root);
      } else {
        start();
      }
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
        root.addEventListener('pointermove', (e) => {
          const r = root.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          stage.style.setProperty('--ma-rx', `${(0.5 - y) * 8}deg`);
          stage.style.setProperty('--ma-ry', `${(x - .5) * 8}deg`);
          stage.style.setProperty('--ma-x', `${x * 100}%`);
          stage.style.setProperty('--ma-y', `${y * 100}%`);
        });
        root.addEventListener('pointerleave', () => {
          ['--ma-rx', '--ma-ry', '--ma-x', '--ma-y'].forEach((k) => stage.style.removeProperty(k));
        });
      }
    };

    const initUgcPreview = (root) => {
      if (!root || root.dataset.ugReady === 'true') return;
      root.dataset.ugReady = 'true';
      const stage = root.querySelector('.bs-ugc-stage');
      const phone = root.querySelector('.bs-ugc-phone');
      const play = root.querySelector('.bs-ugc-play');
      if (!stage || !phone || !play) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      let timer = 0;
      let revealTimer = 0;
      const stop = () => {
        clearTimeout(timer);
        timer = 0;
        phone.classList.remove('bs-ugc-active');
        play.setAttribute('aria-label', 'Play illustrated UGC preview');
        play.querySelector('path')?.setAttribute('d', 'M8 5v14l12-7Z');
      };
      root._bsUgcStop = () => {
        stop();
        clearTimeout(revealTimer);
        revealTimer = 0;
        root.classList.remove('bs-ugc-playing');
      };
      play.addEventListener('click', () => {
        if (phone.classList.contains('bs-ugc-active')) { stop(); return; }
        if (reduced.matches) return;
        phone.classList.add('bs-ugc-active');
        play.setAttribute('aria-label', 'Stop illustrated UGC preview');
        play.querySelector('path')?.setAttribute('d', 'M6 6h12v12H6Z');
        timer = setTimeout(stop, 3000);
      });
      if (reduced.matches) {
        play.hidden = true;
        root._bsUgcPlay = () => { root.classList.remove('bs-ugc-pending'); };
        return;
      }
      let started = false;
      let observer;
      const start = (replay = false) => {
        if (started && !replay) return;
        started = true;
        observer?.disconnect();
        clearTimeout(revealTimer);
        revealTimer = 0;
        stop();
        root.classList.remove('bs-ugc-pending', 'bs-ugc-playing');
        if (reduced.matches) return;
        void root.offsetWidth;
        root.classList.add('bs-ugc-playing');
        revealTimer = setTimeout(() => {
          root.classList.remove('bs-ugc-playing');
          revealTimer = 0;
        }, 3200);
      };
      root._bsUgcPlay = start;
      if ('IntersectionObserver' in window) {
        root.classList.add('bs-ugc-pending');
        observer = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) start();
        }, { threshold: .25 });
        observer.observe(root);
        new IntersectionObserver((entries) => {
          if (entries.every((e) => !e.isIntersecting)) stop();
        }).observe(root);
      } else {
        start();
      }
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        root.addEventListener('pointermove', (e) => {
          const r = root.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          stage.style.setProperty('--ug-rx', `${(.5 - y) * 8}deg`);
          stage.style.setProperty('--ug-ry', `${(x - .5) * 8}deg`);
          stage.style.setProperty('--ug-x', `${x * 100}%`);
          stage.style.setProperty('--ug-y', `${y * 100}%`);
        });
        root.addEventListener('pointerleave', () => {
          ['--ug-rx', '--ug-ry', '--ug-x', '--ug-y'].forEach((k) => stage.style.removeProperty(k));
        });
      }
    };

    const initSeoPreview = (root) => {
      if (!root || root.dataset.seoReady === 'true') return;
      root.dataset.seoReady = 'true';
      const config = { trafficBefore: 8000, trafficAfter: 12400, rankBefore: 12, rankAfter: 3, cvrBefore: 1.6, cvrAfter: 3.2 };
      const stage = root.querySelector('.bs-seo-stage');
      const phone = root.querySelector('.bs-seo-phone');
      if (!stage || !phone) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const format = new Intl.NumberFormat('en-IN');
      const get = (k) => root.querySelector(`[data-count="${k}"]`);
      const setText = (el, v) => { if (el) el.textContent = String(v); };
      const value = (k, v) => setText(root.querySelector(`[data-value="${k}"]`), v);
      const pct = (a, b) => a > 0 ? `${b >= a ? '+' : ''}${Math.round((b / a - 1) * 100)}%` : '—';
      value('trafficLift', pct(config.trafficBefore, config.trafficAfter));
      value('lift', pct(config.cvrBefore, config.cvrAfter));
      value('before', config.cvrBefore.toFixed(1) + '%');
      value('after', config.cvrAfter.toFixed(1) + '%');
      const setMode = (mode) => {
        phone.dataset.mode = mode;
        phone.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      };
      phone.querySelectorAll('button[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
      const counters = [
        ['traffic', config.trafficBefore, config.trafficAfter, 350, 1500, (v) => format.format(Math.round(v))],
        ['rank', config.rankBefore, config.rankAfter, 500, 1300, (v) => Math.round(v)],
        ['cvr', config.cvrBefore, config.cvrAfter, 1450, 1050, (v) => v.toFixed(1)]
      ];
      let started = false;
      let frame = 0;
      let visible = true;
      const finish = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        counters.forEach(([k, , b, , , f]) => setText(get(k), f(b)));
        root.classList.remove('bs-seo-pending', 'bs-seo-playing');
      };
      finish();
      root._bsSeoStop = finish;
      let observer;
      const start = (replay = false) => {
        if (started && !replay) return;
        started = true;
        observer?.disconnect();
        cancelAnimationFrame(frame);
        frame = 0;
        visible = true;
        root.classList.remove('bs-seo-pending', 'bs-seo-playing');
        if (reduced.matches) {
          finish();
          return;
        }
        void root.offsetWidth;
        root.classList.add('bs-seo-playing');
        const origin = performance.now();
        const tick = (now) => {
          if (!visible || reduced.matches) {
            finish();
            return;
          }
          const elapsed = now - origin;
          counters.forEach(([k, a, b, d, t, f]) => {
            const p = Math.max(0, Math.min(1, (elapsed - d) / t));
            setText(get(k), f(a + (b - a) * (1 - Math.pow(1 - p, 3))));
          });
          if (elapsed < 2800) frame = requestAnimationFrame(tick);
          else finish();
        };
        tick(origin);
      };
      root._bsSeoPlay = start;
      if (!reduced.matches && 'IntersectionObserver' in window) {
        root.classList.add('bs-seo-pending');
        observer = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            visible = e.isIntersecting;
            if (visible) start();
            else if (started) finish();
          });
        }, { threshold: .2 });
        observer.observe(root);
      } else {
        start();
      }
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        root.addEventListener('pointermove', (e) => {
          if (reduced.matches) return;
          const r = root.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          stage.style.setProperty('--seo-rx', `${(.5 - y) * 8}deg`);
          stage.style.setProperty('--seo-ry', `${(x - .5) * 8}deg`);
          stage.style.setProperty('--seo-x', `${x * 100}%`);
          stage.style.setProperty('--seo-y', `${y * 100}%`);
        });
        root.addEventListener('pointerleave', () => {
          ['--seo-rx', '--seo-ry', '--seo-x', '--seo-y'].forEach((k) => stage.style.removeProperty(k));
        });
      }
    };

    const initSocialPreview = (root) => {
      if (!root || root.dataset.smReady === 'true') return;
      root.dataset.smReady = 'true';
      const config = { reachBefore: 30125, reachAfter: 48200, interactions: 2796 };
      const posts = [
        ['post', 'Small rituals. Better days.', 128],
        ['story', 'A little care for your day.', 94],
        ['reel', 'A simple routine in three steps.', 216],
        ['story', 'Behind the brand.', 82],
        ['post', 'Meet your daily essentials.', 164],
        ['reel', 'How we use it.', 193],
        ['story', 'Your weekly reset.', 107]
      ];
      const stage = root.querySelector('.bs-social-stage');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const fmt = new Intl.NumberFormat('en-IN');
      const like = root.querySelector('.bs-social-like');
      const art = root.querySelector('.bs-social-art');
      const setText = (el, v) => { if (el) el.textContent = String(v); };
      if (!stage || !like || !art) return;
      let selected = 0;
      const liked = new Set();
      const render = () => {
        const [format, caption, count] = posts[selected];
        art.dataset.format = format;
        setText(root.querySelector('[data-format-label]'), format[0].toUpperCase() + format.slice(1));
        setText(root.querySelector('[data-posttext]'), caption);
        setText(root.querySelector('[data-likes]'), fmt.format(count + (liked.has(selected) ? 1 : 0)) + ' likes');
        like.setAttribute('aria-pressed', String(liked.has(selected)));
        root.querySelectorAll('[data-day]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.day) === selected)));
      };
      root.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
        selected = Number(b.dataset.day);
        render();
      }));
      like.addEventListener('click', () => {
        if (liked.has(selected)) liked.delete(selected);
        else liked.add(selected);
        render();
      });
      render();
      const rate = config.reachAfter > 0 ? config.interactions / config.reachAfter * 100 : 0;
      const growth = config.reachBefore > 0 ? (config.reachAfter / config.reachBefore - 1) * 100 : 0;
      setText(root.querySelector('[data-growth]'), config.reachBefore > 0 ? `${growth >= 0 ? '+' : ''}${Math.round(growth)}%` : '—');
      setText(root.querySelector('[data-interactions]'), fmt.format(config.interactions) + ' interactions');
      const reach = root.querySelector('[data-count="reach"]');
      const eng = root.querySelector('[data-count="rate"]');
      let started = false;
      let frame = 0;
      const finish = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        setText(reach, fmt.format(config.reachAfter));
        setText(eng, rate.toFixed(1) + '%');
        root.classList.remove('bs-social-pending', 'bs-social-playing');
      };
      finish();
      root._bsSocialStop = finish;
      let observer;
      const start = (replay = false) => {
        if (started && !replay) return;
        started = true;
        observer?.disconnect();
        cancelAnimationFrame(frame);
        frame = 0;
        root.classList.remove('bs-social-pending', 'bs-social-playing');
        if (reduced.matches) {
          finish();
          return;
        }
        void root.offsetWidth;
        root.classList.add('bs-social-playing');
        const origin = performance.now();
        const tick = (now) => {
          if (reduced.matches) {
            finish();
            return;
          }
          const elapsed = now - origin;
          const p = Math.max(0, Math.min(1, (elapsed - 1350) / 1100));
          const ease = 1 - Math.pow(1 - p, 3);
          setText(reach, fmt.format(Math.round(config.reachBefore + (config.reachAfter - config.reachBefore) * ease)));
          setText(eng, (rate * ease).toFixed(1) + '%');
          if (elapsed < 2900) frame = requestAnimationFrame(tick);
          else finish();
        };
        tick(origin);
      };
      root._bsSocialPlay = start;
      if (!reduced.matches && 'IntersectionObserver' in window) {
        root.classList.add('bs-social-pending');
        observer = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) start();
            else if (started) finish();
          });
        }, { threshold: .2 });
        observer.observe(root);
      } else {
        start();
      }
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        root.addEventListener('pointermove', (e) => {
          if (reduced.matches) return;
          const r = root.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          stage.style.setProperty('--sm-rx', `${(.5 - y) * 8}deg`);
          stage.style.setProperty('--sm-ry', `${(x - .5) * 8}deg`);
          stage.style.setProperty('--sm-x', `${x * 100}%`);
          stage.style.setProperty('--sm-y', `${y * 100}%`);
        });
        root.addEventListener('pointerleave', () => {
          ['--sm-rx', '--sm-ry', '--sm-x', '--sm-y'].forEach((k) => stage.style.removeProperty(k));
        });
      }
    };

    initDevPreview(previewDev);
    initMetaPreview(previewMeta);
    initUgcPreview(previewUgc);
    initSeoPreview(previewSeo);
    initSocialPreview(previewSocial);

    let activeButton = serviceButtons.find((item) => item.getAttribute('aria-pressed') === 'true') || serviceButtons[0] || null;
    const updatePreview = (button, replay = false) => {
      const tabChanged = activeButton !== button;
      activeButton = button;
      serviceButtons.forEach((item) => {
        const active = item === button;
        item.setAttribute('aria-pressed', String(active));
        item.closest('.showcase-service-item').classList.toggle('active', active);
      });
      preview.classList.add('is-changing');
      const previewType = button.dataset.previewType || '';
      const showDevPreview = previewType === 'dev';
      const showMetaPreview = previewType === 'meta';
      const showUgcPreview = previewType === 'ugc';
      const showSeoPreview = previewType === 'seo';
      const showSocialPreview = previewType === 'social';
      const showWidgetPreview = showDevPreview || showMetaPreview || showUgcPreview || showSeoPreview || showSocialPreview;
      previewMedia.classList.toggle('is-dev-preview', showDevPreview);
      previewMedia.classList.toggle('is-meta-preview', showMetaPreview);
      previewMedia.classList.toggle('is-ugc-preview', showUgcPreview);
      previewMedia.classList.toggle('is-seo-preview', showSeoPreview);
      previewMedia.classList.toggle('is-social-preview', showSocialPreview);
      previewImage.hidden = showWidgetPreview;
      previewImage.setAttribute('aria-hidden', String(showWidgetPreview));
      if (previewDev) {
        previewDev.hidden = !showDevPreview;
        previewDev.setAttribute('aria-hidden', String(!showDevPreview));
        if (showDevPreview && typeof previewDev._bsDevPlay === 'function') previewDev._bsDevPlay(replay || tabChanged);
        else if (!showDevPreview && typeof previewDev._bsDevReset === 'function') previewDev._bsDevReset();
      }
      if (previewMeta) {
        previewMeta.hidden = !showMetaPreview;
        previewMeta.setAttribute('aria-hidden', String(!showMetaPreview));
        if (showMetaPreview && typeof previewMeta._bsMetaPlay === 'function') previewMeta._bsMetaPlay(replay || tabChanged);
        else if (!showMetaPreview && typeof previewMeta._bsMetaStop === 'function') previewMeta._bsMetaStop();
      }
      if (previewUgc) {
        previewUgc.hidden = !showUgcPreview;
        previewUgc.setAttribute('aria-hidden', String(!showUgcPreview));
        if (showUgcPreview && typeof previewUgc._bsUgcPlay === 'function') previewUgc._bsUgcPlay(replay || tabChanged);
        else if (!showUgcPreview && typeof previewUgc._bsUgcStop === 'function') previewUgc._bsUgcStop();
      }
      if (previewSeo) {
        previewSeo.hidden = !showSeoPreview;
        previewSeo.setAttribute('aria-hidden', String(!showSeoPreview));
        if (showSeoPreview && typeof previewSeo._bsSeoPlay === 'function') previewSeo._bsSeoPlay(replay || tabChanged);
        else if (!showSeoPreview && typeof previewSeo._bsSeoStop === 'function') previewSeo._bsSeoStop();
      }
      if (previewSocial) {
        previewSocial.hidden = !showSocialPreview;
        previewSocial.setAttribute('aria-hidden', String(!showSocialPreview));
        if (showSocialPreview && typeof previewSocial._bsSocialPlay === 'function') previewSocial._bsSocialPlay(replay || tabChanged);
        else if (!showSocialPreview && typeof previewSocial._bsSocialStop === 'function') previewSocial._bsSocialStop();
      }
      if (!showWidgetPreview && button.dataset.image) {
        previewImage.src = button.dataset.image;
        previewImage.alt = `${button.dataset.title} service preview`;
      }
      requestAnimationFrame(() => preview.classList.remove('is-changing'));
    };

    serviceButtons.forEach((button) => {
      button.addEventListener('pointerenter', (event) => {
        if (!event.pointerType || event.pointerType === 'mouse') updatePreview(button, true);
      });
      button.addEventListener('focus', () => updatePreview(button, activeButton !== button));
      button.addEventListener('click', () => {
        updatePreview(button, activeButton !== button);
        if (window.innerWidth <= 760) {
          const previewRect = preview.getBoundingClientRect();
          if (previewRect.top < 104 || previewRect.bottom > window.innerHeight) {
            window.scrollTo({
              top: Math.max(0, window.scrollY + previewRect.top - 108),
              behavior: reduceMotion ? 'auto' : 'smooth'
            });
          }
        }
      });
    });
  })();
