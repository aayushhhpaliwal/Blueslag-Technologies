  (() => {
    'use strict';
    const section = document.getElementById('co-life');
    if (!section) return;
    const tiles = [...section.querySelectorAll('.co-tile')];
    const box = section.querySelector('[data-co-lightbox]');
    if (!box || !tiles.length) return;
    const img = box.querySelector('img');
    const cap = box.querySelector('figcaption');
    const closeBtn = box.querySelector('.co-lb-close');
    let index = 0;
    let last = null;

    const render = () => {
      const t = tiles[index];
      const thumb = t.querySelector('img');
      img.src = t.dataset.full || thumb.src;
      img.alt = thumb.alt;
      cap.textContent = `${t.querySelector('span').textContent} · ${index + 1} / ${tiles.length}`;
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') {
        const f = [...box.querySelectorAll('button')];
        const at = f.indexOf(document.activeElement);
        if (e.shiftKey && at <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && at === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    const open = (i) => {
      index = i;
      last = document.activeElement;
      if (document.body) {
        const portal = document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }));
        if (box.parentElement !== portal) portal.append(box);
      }
      render();
      box.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => box.classList.add('is-open'));
      closeBtn.focus({ preventScroll: true });
      document.addEventListener('keydown', onKey);
    };
    const close = () => {
      box.classList.remove('is-open');
      box.hidden = true;
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      if (last && last.focus) last.focus({ preventScroll: true });
    };
    const step = (d) => { index = (index + d + tiles.length) % tiles.length; render(); };

    tiles.forEach((t, i) => t.addEventListener('click', () => open(i)));
    closeBtn.addEventListener('click', close);
    box.querySelector('.co-lb-prev').addEventListener('click', () => step(-1));
    box.querySelector('.co-lb-next').addEventListener('click', () => step(1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
  })();
