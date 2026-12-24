(() => {
  'use strict';
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return;

  // Editable list of magnetic elements
  const MAGNETIC = '.co-hero-actions .btn, .co-careers .btn, .csf-actions .btn, .hero-actions .btn, .pm-actions .pm-button, .ts-actions .btn, .cta-actions .btn, .bsk-sticker, .footer-banner-cta';
  const MAX_SHIFT = 14;
  const clampShift = (value) => Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, value));

  document.querySelectorAll(MAGNETIC).forEach((el) => {
    if (el.dataset.magnetic === '1') return;
    el.dataset.magnetic = '1';
    const strength = el.classList.contains('bsk-sticker') ? .34 : .2;
    let rect = null;
    let frame = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;

    const loop = () => {
      x += (tx - x) * .2;
      y += (ty - y) * .2;
      const settled = Math.abs(tx - x) + Math.abs(ty - y) < .05;
      if (settled) {
        x = tx;
        y = ty;
      }
      el.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
      frame = settled ? 0 : requestAnimationFrame(loop);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    el.addEventListener('pointerenter', () => { rect = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', (event) => {
      if (!rect) rect = el.getBoundingClientRect();
      tx = clampShift((event.clientX - rect.left - rect.width / 2) * strength);
      ty = clampShift((event.clientY - rect.top - rect.height / 2) * strength * 1.2);
      run();
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      rect = null;
      tx = 0;
      ty = 0;
      run();
    });
  });
})();
