(() => {
  'use strict';
  const root = document.getElementById('ugc-lab');
  if (!root || root.dataset.uglInit === '1') return;
  root.dataset.uglInit = '1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Hook battle: steps drive the arena stage ---
  const arena = root.querySelector('.ugl-arena');
  const steps = Array.from(root.querySelectorAll('.ugl-step-btn'));
  const statusText = root.querySelector('.ugl-status-text');
  const STATUS = { brief: 'Writing hooks', shoot: 'Filming creators', test: 'Testing live', scale: 'Scaling winner' };
  const STEP_MS = { brief: 2200, shoot: 2400, test: 2800, scale: 3600 };
  let index = steps.length - 1;
  let timer = 0;
  let inView = false;
  let paused = false;

  const show = (i) => {
    index = i;
    const stage = steps[i].dataset.stage;
    arena.dataset.stage = stage;
    if (statusText) statusText.textContent = STATUS[stage] || '';
    root.style.setProperty('--ugl-step-ms', (STEP_MS[stage] || 2600) + 'ms');
    steps.forEach((btn, n) => {
      if (n === i) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
  };
  const stop = () => { clearTimeout(timer); timer = 0; root.classList.remove('is-playing'); };
  const tick = () => {
    show((index + 1) % steps.length);
    timer = setTimeout(tick, STEP_MS[steps[index].dataset.stage] || 2600);
  };
  const play = () => {
    if (reduceMotion || paused || !inView || timer) return;
    root.classList.add('is-playing');
    timer = setTimeout(tick, STEP_MS[steps[index].dataset.stage] || 2600);
  };

  // Static end state until the loop starts (and for reduced motion)
  show(steps.length - 1);

  steps.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      stop();
      paused = true; // a chosen step stays until the visitor leaves the section
      show(i);
    });
  });

  // Reels: attach sources near the viewport, play only while visible
  const videos = Array.from(root.querySelectorAll('.ugl-video'));
  const loadVideos = () => videos.forEach((v) => {
    if (v.dataset.loaded) return;
    v.dataset.loaded = '1';
    v.muted = true;
    v.preload = reduceMotion ? 'metadata' : 'auto';
    v.src = v.dataset.src + (reduceMotion ? '#t=1' : '');
  });
  const playVideos = (on) => videos.forEach((v) => {
    if (on && !reduceMotion) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  });
  if ('IntersectionObserver' in window && arena) {
    const near = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { loadVideos(); near.disconnect(); }
    }, { rootMargin: '600px 0px' });
    near.observe(arena);
  } else {
    loadVideos();
  }

  if (!reduceMotion && 'IntersectionObserver' in window && arena) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      playVideos(inView);
      if (inView) {
        if (!timer && !paused) { index = -1; root.classList.add('is-playing'); tick(); }
      } else {
        stop();
        paused = false;
      }
    }, { threshold: 0.35 }).observe(arena);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stop(); playVideos(false); } else if (inView) { play(); playVideos(true); }
    });
  }

  if (reduceMotion) return;

  // --- Seamless formats loop: clone the list once ---
  const formats = root.querySelector('.ugl-formats');
  const list = formats && formats.querySelector('.ugl-formats-list');
  const track = formats && formats.querySelector('.ugl-formats-track');
  if (!list || !track) return;
  const clone = list.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  clone.removeAttribute('aria-label');
  track.append(clone);
  formats.classList.add('is-looping');
})();
