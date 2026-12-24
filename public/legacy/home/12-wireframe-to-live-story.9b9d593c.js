  (() => {
    'use strict';
    const section = document.getElementById('wireframe-story');
    if (!section) return;

    const pin = section.querySelector('.wf-pin');
    const stage = section.querySelector('.wf-stage');
    const frame = section.querySelector('.wf-frame');
    const wires = [...section.querySelectorAll('.wf-wire')];
    const tiles = [...section.querySelectorAll('.wf-tile')];
    const handle = section.querySelector('.wf-handle');
    const status = section.querySelector('.wf-status');
    const bar = section.querySelector('.wf-progress i');
    const tags = section.querySelectorAll('.wf-tag');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pin || !stage || !frame || !wires.length || !tiles.length || !handle || !status || !bar) return;

    let raf = 0;
    let dragging = false;
    let manual = null;
    let lastProgress = -1;
    let lastRenderedP = -1;
    let lastReduced = null;
    let dirty = true;

    const clamp = (x) => Math.max(0, Math.min(1, x));
    const ease = (x) => {
      const t = clamp(x);
      return t * t * (3 - 2 * t);
    };
    const phase = (p, a, b) => ease((p - a) / (b - a));

    const setSplit = (value) => {
      frame.style.setProperty('--split', `${value}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(value)));
    };

    const render = () => {
      raf = 0;
      const p = clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - pin.offsetHeight));
      const reduced = reducedQuery.matches;
      if (lastProgress >= 0 && Math.abs(p - lastProgress) > 0.002 && !dragging) manual = null;
      lastProgress = p;

      if (!dirty && Math.abs(p - lastRenderedP) < 0.0005 && reduced === lastReduced) return;
      dirty = false;
      lastRenderedP = p;
      lastReduced = reduced;

      const enter = phase(p, 0, 0.10);
      const draw = clamp((p - 0.025) / 0.36);
      const live = clamp((p - 0.40) / 0.48);
      const ready = reduced || p >= 0.94;

      stage.style.transform = reduced
        ? 'none'
        : `perspective(1600px) translateY(${(1 - enter) * 30}px) rotateX(${(1 - enter) * 18}deg) scale(${0.87 + 0.13 * enter})`;

      wires.forEach((el, i) => {
        const a = reduced || manual !== null ? 1 : phase(draw, i / wires.length, (i + 0.90) / wires.length);
        el.style.opacity = a;
        const shapes = el.querySelectorAll('rect, path');
        shapes.forEach((shape, j) => {
          shape.style.opacity = reduced ? 1 : phase(a, (j / Math.max(1, el.children.length)) * 0.38, 1);
        });
      });

      tiles.forEach((el, i) => {
        el.style.opacity = reduced || manual !== null ? 1 : phase(live, i / tiles.length, (i + 0.92) / tiles.length);
      });

      setSplit(manual !== null ? manual : reduced ? 50 : 50 * phase(p, 0.94, 0.99));
      handle.style.opacity = ready ? '1' : '0';
      handle.style.pointerEvents = ready ? 'auto' : 'none';
      handle.tabIndex = ready ? 0 : -1;
      tags.forEach((tag) => { tag.style.opacity = ready ? '1' : '0'; });

      const index = Math.min(wires.length - 1, Math.floor((p < 0.40 ? draw : live) * wires.length));
      status.textContent = ready
        ? 'Drag to compare'
        : `${p < 0.40 ? 'Building wireframe · ' : 'Revealing live design · '}${wires[index].dataset.name}`;
      bar.style.width = `${reduced ? 100 : p * 100}%`;
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const move = (event) => {
      const rect = frame.getBoundingClientRect();
      manual = clamp((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      dirty = true;
      queue();
    };

    handle.addEventListener('pointerdown', (event) => {
      dragging = true;
      handle.setPointerCapture(event.pointerId);
      move(event);
    });
    handle.addEventListener('pointermove', (event) => {
      if (dragging) move(event);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
      handle.addEventListener(type, () => { dragging = false; });
    });
    handle.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      manual = event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 100
          : clamp((Number(handle.getAttribute('aria-valuenow')) + (event.key === 'ArrowLeft' ? -5 : 5)) / 100) * 100;
      dirty = true;
      queue();
    });

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', () => {
      dirty = true;
      queue();
    }, { passive: true });
    reducedQuery.addEventListener('change', () => {
      dirty = true;
      queue();
    });
    render();
  })();
