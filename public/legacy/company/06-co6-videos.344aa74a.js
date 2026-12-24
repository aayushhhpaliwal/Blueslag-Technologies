  (() => {
    'use strict';
    const section = document.getElementById('co-reels');
    if (!section) return;
    const rail = section.querySelector('[data-co-rail]');
    const reels = [...section.querySelectorAll('.co-reel')];
    const prev = section.querySelector('[data-co-prev]');
    const next = section.querySelector('[data-co-next]');
    const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let loaded = false;

    // Load the videos (first frame only) once the rail is near the screen
    const load = () => {
      if (loaded) return;
      loaded = true;
      reels.forEach((r) => {
        const v = r.querySelector('video');
        if (v && !v.src && v.dataset.src) { v.preload = 'metadata'; v.src = v.dataset.src; }
      });
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '400px 0px' });
      io.observe(rail);
    } else {
      load();
    }

    const stopAll = (except) => reels.forEach((r) => {
      if (r === except) return;
      const v = r.querySelector('video');
      if (v && !v.paused) v.pause();
      r.classList.remove('is-playing');
    });
    const play = (r) => {
      load();
      stopAll(r);
      const v = r.querySelector('video');
      if (!v) return;
      const p = v.play();
      r.classList.add('is-playing');
      if (p && typeof p.catch === 'function') p.catch(() => r.classList.remove('is-playing'));
    };
    const pause = (r) => {
      const v = r.querySelector('video');
      if (v) v.pause();
      r.classList.remove('is-playing');
    };

    reels.forEach((r) => {
      r.addEventListener('click', () => (r.classList.contains('is-playing') ? pause(r) : play(r)));
      if (hoverable) {
        r.addEventListener('pointerenter', () => play(r));
        r.addEventListener('pointerleave', () => pause(r));
      }
    });
    // Pause everything when the section leaves the screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { if (!e.isIntersecting) stopAll(null); }).observe(section);
    }

    // Arrow buttons scroll by one screen of reels
    const update = () => {
      if (!prev || !next) return;
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
    };
    const by = (d) => rail.scrollBy({ left: d * Math.max(260, rail.clientWidth * .7), behavior: 'smooth' });
    if (prev) prev.addEventListener('click', () => by(-1));
    if (next) next.addEventListener('click', () => by(1));
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();
