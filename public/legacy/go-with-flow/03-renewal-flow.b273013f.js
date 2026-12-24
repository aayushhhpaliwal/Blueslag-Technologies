  (() => {
    'use strict';
    const list = document.getElementById('gwf-steps');
    if (!list) return;
    const steps = [...list.querySelectorAll('.gwf-step')];
    const fill = list.querySelector('.gwf-rail');
    const label = document.getElementById('gwf-flow-step-label');
    const detail = document.getElementById('gwf-flow-detail');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = 0;
    let timer = 0;
    let manual = false;
    let inView = false;

    const show = (index) => {
      active = index;
      steps.forEach((step, i) => {
        step.classList.toggle('is-active', i === index);
        step.classList.toggle('is-done', i < index);
        step.setAttribute('aria-pressed', String(i === index));
      });
      fill.style.setProperty('--gwf-progress', String(index / (steps.length - 1)));
      label.textContent = 'Step ' + String(index + 1).padStart(2, '0');
      detail.textContent = steps[index].dataset.detail;
    };
    const stop = () => { window.clearInterval(timer); timer = 0; };
    const sync = () => {
      if (manual || reduceMotion || !inView || document.hidden) return stop();
      if (!timer) timer = window.setInterval(() => show((active + 1) % steps.length), 2800);
    };

    steps.forEach((step, i) => step.addEventListener('click', () => { manual = true; stop(); show(i); }));
    show(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => { inView = entry.isIntersecting; });
        sync();
      }, { threshold: .35 }).observe(list);
    }
    document.addEventListener('visibilitychange', sync);
  })();
