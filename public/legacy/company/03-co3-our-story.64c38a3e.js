  (() => {
    'use strict';
    const steps = document.querySelector('#co-story [data-co-steps]');
    if (!steps) return;
    const fill = () => { steps.classList.add('is-in'); steps.style.setProperty('--fill', '1'); };
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { fill(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fill(); io.disconnect(); } }, { threshold: .35 });
    io.observe(steps);
  })();
