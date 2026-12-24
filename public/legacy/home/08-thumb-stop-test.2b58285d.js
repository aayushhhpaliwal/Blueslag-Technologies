  (() => {
    'use strict';
    const section = document.getElementById('thumb-stop');
    if (!section || section.dataset.tsInit === '1') return;
    section.dataset.tsInit = '1';

    const screen = section.querySelector('[data-ts-screen]');
    const feed = section.querySelector('[data-ts-feed]');
    const timerEl = section.querySelector('[data-ts-timer]');
    const stopBtn = section.querySelector('[data-ts-stop]');
    const stopLabel = section.querySelector('[data-ts-stop-label]');
    const timeEl = section.querySelector('[data-ts-time]');
    const verdictEl = section.querySelector('[data-ts-verdict]');
    const statusEl = section.querySelector('#ts-status');
    const score = section.querySelector('.ts-score');
    if (!screen || !feed || !timerEl || !stopBtn || !stopLabel || !timeEl || !verdictEl || !statusEl || !score) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HOOK_WINDOW = 1.7;  // seconds a mobile post gets before the thumb moves on
    const DWELL = .62;        // seconds each reel rests in the feed
    const SWIPE = .26;        // seconds per flick to the next reel
    const PHASE = DWELL + SWIPE;

    // Editable feed reels (9:16 videos). hook = on-screen text, caption = post caption
    const reels = [
      { src: 'https://cdn.shopify.com/videos/c/o/v/a7adc4fbf4154c2789e8538ed3b6bdeb.mp4', handle: '@blueslag.ugc', hook: 'Wait for the reveal', caption: 'Unboxing the one I keep re-ordering' },
      { src: 'https://cdn.shopify.com/videos/c/o/v/260ab1fd724d45f3b0d19b13049bcf8c.mp4', handle: '@blueslag.studio', hook: '3 reasons I switched', caption: 'Honest review, no script' },
      { src: 'https://cdn.shopify.com/videos/c/o/v/3a203e5b8ae64fb78c800a2330a20772.mp4', handle: '@blueslag.creators', hook: "Don't scroll yet", caption: 'You need to see this up close' },
      { src: 'https://cdn.shopify.com/videos/c/o/v/64981848518b47c4bf3ded34d80b676c.mp4', handle: '@blueslag.reels', hook: 'Before vs after', caption: 'Real light, real result' },
      { src: 'https://cdn.shopify.com/videos/c/o/v/4b10d03fb36944448126b104f350632b.mp4', handle: '@blueslag.ads', hook: 'My 10-second routine', caption: 'Packed for real life' },
      { src: 'https://cdn.shopify.com/videos/c/o/v/20915f60d453475f9a902481158e9aa0.mp4', handle: '@blueslag.labs', hook: 'I tried it for 7 days', caption: 'Day 1 vs day 7' }
    ];
    const RAIL = '<svg viewBox="0 0 24 24"><path d="M20.8 8.6c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.6Z"/></svg>'
      + '<svg viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"/></svg>'
      + '<svg viewBox="0 0 24 24"><path d="m21 3-9.5 9.5M21 3l-6 18-3.5-8.5L3 9l18-6Z"/></svg>';
    const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5"/></svg>';

    const cards = reels.map((reel) => {
      const el = document.createElement('article');
      el.className = 'ts-card';
      const video = document.createElement('video');
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      const hook = document.createElement('p');
      hook.className = 'ts-hook';
      const hookText = document.createElement('span');
      hookText.textContent = reel.hook;
      hook.append(hookText);
      const meta = document.createElement('div');
      meta.className = 'ts-meta';
      const handle = document.createElement('strong');
      handle.textContent = reel.handle;
      const caption = document.createElement('span');
      caption.textContent = reel.caption;
      const audio = document.createElement('em');
      audio.textContent = '\u266A Original audio';
      meta.append(handle, caption, audio);
      const rail = document.createElement('div');
      rail.className = 'ts-rail';
      rail.innerHTML = RAIL;
      const live = document.createElement('span');
      live.className = 'ts-live';
      live.innerHTML = `${CHECK}Thumb stopped`;
      el.append(video, hook, meta, rail, live);
      feed.append(el);
      video.addEventListener('error', () => { video.style.visibility = 'hidden'; });
      return { el, video, reel, hydrated: false };
    });
    const count = cards.length;

    const hydrate = () => {
      cards.forEach((card) => {
        if (card.hydrated) return;
        card.hydrated = true;
        card.video.preload = 'metadata';
        card.video.src = `${card.reel.src}#t=0.6`;
      });
    };
    const safePlay = (video) => {
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
    };

    let state = reduce ? 'still' : 'feed';   // feed | settling | stopped | still
    let pos = 0;
    let cycleT = 0;
    let roundT = 0;
    let stoppedAt = 0;
    let visible = false;
    let frame = 0;
    let last = 0;

    const mod = (a, b) => ((a % b) + b) % b;
    const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const current = () => cards[mod(pos, count)];

    const render = () => {
      const moving = state === 'feed' || state === 'settling';
      const swipe = moving ? Math.max(0, Math.min(1, (cycleT - DWELL) / SWIPE)) : 0;
      const display = pos + ease(swipe);
      screen.classList.toggle('is-swiping', swipe > 0 && swipe < 1);
      cards.forEach((card, index) => {
        const d = mod(index - display + 1, count) - 1;
        card.el.style.transform = `translate3d(0, ${(d * 100).toFixed(3)}%, 0)`;
        card.el.style.visibility = d > -1 && d < 1 ? 'visible' : 'hidden';
      });
    };
    const setTimer = (t) => {
      timerEl.textContent = `${Math.min(t, 9.99).toFixed(2)}s`;
      timerEl.classList.toggle('is-late', t > HOOK_WINDOW);
    };

    const land = () => {
      state = 'stopped';
      cycleT = 0;
      render();
      const card = current();
      card.el.classList.add('is-live');
      hydrate();
      if (visible) safePlay(card.video);
      section.classList.add('is-stopped');
      stopBtn.classList.add('is-replay');
      if (reduce || stoppedAt < .15) {
        verdictEl.textContent = 'Stopped';
        statusEl.textContent = 'This is a thumb-stopper: a hook in frame one, a real person and captions for sound-off.';
        stopLabel.textContent = reduce ? 'Pause the reel' : 'Scroll again';
        return;
      }
      const shown = `${stoppedAt.toFixed(2)}s`;
      const inTime = stoppedAt <= HOOK_WINDOW;
      timeEl.textContent = shown;
      verdictEl.textContent = inTime ? 'In time' : 'Too late';
      score.classList.toggle('is-good', inTime);
      score.classList.toggle('is-late', !inTime);
      statusEl.textContent = inTime
        ? `Thumb stopped at ${shown}, inside the 1.7-second window. That first frame is the moment our hooks are built for.`
        : `You stopped at ${shown}. In a real feed most people would already have scrolled past, which is why our hooks land in the first half-second.`;
      stopLabel.textContent = 'Scroll again';
    };

    const stop = () => {
      stoppedAt = roundT;
      setTimer(roundT);
      if (cycleT < DWELL) land();
      else state = 'settling';   // finish the flick, then land on the next reel
    };

    const restart = () => {
      const card = current();
      card.el.classList.remove('is-live');
      card.video.pause();
      try { card.video.currentTime = .6; } catch (_) {}
      section.classList.remove('is-stopped');
      score.classList.remove('is-good', 'is-late');
      stopBtn.classList.remove('is-replay');
      timeEl.textContent = '--';
      verdictEl.textContent = 'Waiting';
      if (reduce) {
        state = 'still';
        stopLabel.textContent = 'Play the reel';
        statusEl.textContent = 'Press play to see what a thumb-stopping reel looks like.';
        return;
      }
      state = 'feed';
      roundT = 0;
      cycleT = DWELL - .08;   // flick to a fresh reel right away
      setTimer(0);
      stopLabel.textContent = 'Stop scrolling';
      statusEl.textContent = "The feed is moving again. Press stop when you're ready.";
      start();
    };

    const tick = (time) => {
      if (!visible || document.hidden || (state !== 'feed' && state !== 'settling')) {
        frame = 0;
        last = 0;
        return;
      }
      const dt = last ? Math.min((time - last) / 1000, .05) : 0;
      last = time;
      cycleT += dt;
      if (state === 'feed') {
        roundT += dt;
        setTimer(roundT);
      }
      if (cycleT >= PHASE) {
        cycleT -= PHASE;
        pos += 1;
        if (state === 'settling') {
          frame = 0;
          last = 0;
          land();
          return;
        }
      }
      render();
      frame = requestAnimationFrame(tick);
    };
    function start() {
      if (!frame && visible && !document.hidden && (state === 'feed' || state === 'settling')) {
        frame = requestAnimationFrame(tick);
      }
    }

    stopBtn.addEventListener('click', () => {
      if (state === 'feed') stop();
      else if (state === 'stopped') restart();
      else if (state === 'still') {
        stoppedAt = 0;
        land();
      }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) hydrate();
        section.classList.toggle('is-offscreen', !entry.isIntersecting);
      }, { rootMargin: '500px 0px', threshold: 0 }).observe(section);
      new IntersectionObserver(([entry]) => {
        const wasVisible = visible;
        visible = entry.isIntersecting;
        const card = current();
        if (!visible) {
          if (!card.video.paused) card.video.pause();
          return;
        }
        if (state === 'stopped') safePlay(card.video);
        if (!wasVisible && state === 'feed') {
          roundT = 0;
          setTimer(0);
        }
        start();
      }, { threshold: .3 }).observe(screen);
    } else {
      visible = true;
      hydrate();
    }
    document.addEventListener('visibilitychange', () => {
      const card = current();
      if (document.hidden) {
        if (!card.video.paused) card.video.pause();
      } else if (visible && state === 'stopped') {
        safePlay(card.video);
      }
      start();
    });

    if (reduce) {
      section.classList.add('is-reduced');
      stopLabel.textContent = 'Play the reel';
      statusEl.textContent = 'Press play to see what a thumb-stopping reel looks like.';
    }
    render();
    setTimer(0);
    start();
  })();
