  (() => {
    'use strict';
    const hero = document.getElementById('co-hero');
    if (!hero) return;

    // Transparent nav while this dark hero is on screen
    const siteNav = document.querySelector('.nav');
    if (siteNav && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        siteNav.classList.toggle('nav-over-contact', entry.isIntersecting);
      }).observe(hero);
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // EcomSpark film. A muted YouTube preview autoplays and loops in the hero as soon as it is on screen;
    // any [data-co-film] button opens the full player with sound.
    const film = hero.querySelector('[data-co-hero-film]');
    const modal = hero.querySelector('[data-co-film-modal]');
    if (!film || !modal) return;
    const YT = film.dataset.yt;
    const frameHost = film.querySelector('[data-co-film-frame]');
    const toggle = film.querySelector('.co-film-toggle');
    const playerHost = modal.querySelector('[data-co-film-player]');
    const closeBtn = modal.querySelector('.co-film-close');
    const preview = frameHost.querySelector('iframe');
    if (!preview) return;
    let previewRunning = true;            // the embed autoplays on its own
    let userPaused = false;               // autoplays for everyone; the pause button stops it
    let filmVisible = true;
    let modalOpen = false;
    let lastFocus = null;

    const command = (func, args = []) => {
      if (preview.contentWindow) preview.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
    };
    // While YouTube starts up (black first frame, then its play/pause controls for a few seconds)
    // the poster covers the embed; it fades away once the film has played 3.5s.
    const liveAt = 3.5;
    let ready = false;
    let failed = false;
    const goLive = () => { film.classList.remove('is-waiting'); film.classList.add('is-live'); };
    film.classList.add('is-waiting');
    window.addEventListener('message', (e) => {
      if (e.source !== preview.contentWindow || typeof e.data !== 'string') return;
      let msg;
      try { msg = JSON.parse(e.data); } catch (err) { return; }
      if (!ready) {
        ready = true;
        if (!previewRunning) command('pauseVideo');   // a pause asked for before the player was ready
      }
      if (msg.event === 'onError') { failed = true; return; }   // keep the poster if YouTube refuses to play
      const info = msg.info;
      if (!info || typeof info.currentTime !== 'number') return;
      if (info.currentTime >= liveAt) goLive();
      // loop just before the end, so YouTube's end screen never shows
      if (info.duration && info.currentTime >= info.duration - 0.8) command('seekTo', [0, true]);
    });
    // ask the player to post its state and time to this page (repeated until it answers)
    let asks = 0;
    const listen = setInterval(() => {
      if (ready || ++asks > 40) { clearInterval(listen); return; }
      if (preview.contentWindow) preview.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'co-film', channel: 'widget' }), '*');
    }, 250);
    setTimeout(() => { if (!failed) goLive(); }, 9000);   // never leave the poster up for good
    const sync = () => {
      const run = filmVisible && !userPaused && !modalOpen && !document.hidden;
      if (run !== previewRunning) {          // only on a real change, so YouTube shows no play/pause flash
        command(run ? 'playVideo' : 'pauseVideo');
        previewRunning = run;
      }
      film.classList.toggle('is-paused', !run);
      toggle.setAttribute('aria-pressed', String(run));
      toggle.setAttribute('aria-label', run ? 'Pause the muted preview' : 'Play the muted preview');
    };
    toggle.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    document.addEventListener('visibilitychange', sync);

    const onKey = (e) => {
      if (e.key === 'Escape') { closeFilm(); return; }
      if (e.key !== 'Tab') return;
      const f = [...modal.querySelectorAll('a[href], button')];
      const at = f.indexOf(document.activeElement);
      if (e.shiftKey && at <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    const openFilm = () => {
      lastFocus = document.activeElement;
      if (document.body) {
        const portal = document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }));
        if (modal.parentElement !== portal) portal.append(modal);
      }
      const full = document.createElement('iframe');
      full.src = `https://www.youtube.com/embed/${YT}?autoplay=1&rel=0&playsinline=1`;
      full.title = 'EComSpark 2025 Indore, by Blueslag Technologies';
      full.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen');
      full.referrerPolicy = 'strict-origin-when-cross-origin';
      full.allowFullscreen = true;
      playerHost.replaceChildren(full);
      modalOpen = true;
      sync();
      modal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('is-open'));
      closeBtn.focus({ preventScroll: true });
      document.addEventListener('keydown', onKey);
    };
    const closeFilm = () => {
      modal.classList.remove('is-open');
      modal.hidden = true;
      playerHost.replaceChildren();          // stops the sound
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      modalOpen = false;
      sync();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest && e.target.closest('[data-co-film]');
      if (trigger) { e.preventDefault(); openFilm(); }
    });
    closeBtn.addEventListener('click', closeFilm);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeFilm(); });

    // The embed autoplays by itself; this pauses it off screen and in a background tab, and resumes it on return
    const start = () => {
      toggle.hidden = false;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { filmVisible = e.isIntersecting; sync(); }).observe(film);
      } else {
        filmVisible = true;
        sync();
      }
    };
    start();
  })();
