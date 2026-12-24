  (() => {
    'use strict';
    const section = document.getElementById('kinetic-tape');
    if (!section || section.dataset.bskInit === '1') return;
    section.dataset.bskInit = '1';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Editable tape words: [text, style] where style is '' (solid), 'outline' or 'serif'
    const TAPES = [
      {
        selector: '[data-bsk-tape="navy"]',
        dir: -1,
        speed: 54,
        words: [
          ['Scroll-stopping UGC', ''],
          ['AI creative', 'serif'],
          ['Meta & Google ads', ''],
          ['Hooks that hold', 'outline'],
          ['Shopify stores', ''],
          ['Revenue, not reach', 'serif']
        ]
      },
      {
        selector: '[data-bsk-tape="lime"]',
        dir: 1,
        speed: 42,
        words: [
          ['Hook', ''],
          ['Hold', 'outline'],
          ['Click', ''],
          ['Convert', 'serif'],
          ['Repeat', 'outline']
        ]
      }
    ];
    const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.6 4.9 2.6 8.3 10.5 10.5-7.9 2.2-9.9 5.6-10.5 10.5C11.4 17.6 9.4 14.2 1.5 12 9.4 9.8 11.4 6.4 12 1.5Z"/></svg>';

    const buildSet = (words) => {
      const list = document.createElement('ul');
      list.className = 'bsk-set';
      words.forEach(([text, style]) => {
        const word = document.createElement('li');
        word.className = 'bsk-word' + (style ? ` is-${style}` : '');
        word.textContent = text;
        const star = document.createElement('li');
        star.className = 'bsk-star';
        star.innerHTML = STAR;
        list.append(word, star);
      });
      return list;
    };

    const tapes = TAPES.map((cfg) => {
      const tape = section.querySelector(cfg.selector);
      const track = tape ? tape.querySelector('.bsk-track') : null;
      if (!track) return null;
      track.append(buildSet(cfg.words));
      return { ...cfg, tape, track, setWidth: 0, offset: 0 };
    }).filter(Boolean);
    if (!tapes.length) return;

    const render = (tape) => {
      tape.track.style.transform = `translate3d(${(-tape.offset).toFixed(2)}px, 0, 0)`;
    };

    // Fill each tape with enough copies to loop seamlessly
    const layout = () => {
      tapes.forEach((tape) => {
        while (tape.track.children.length > 1) tape.track.lastElementChild.remove();
        tape.setWidth = tape.track.firstElementChild.getBoundingClientRect().width;
        if (!tape.setWidth) return;
        const copies = Math.ceil(tape.tape.clientWidth / tape.setWidth) + 1;
        for (let i = 0; i < copies; i++) tape.track.append(buildSet(tape.words));
        tape.offset %= tape.setWidth;
        render(tape);
      });
    };

    let visible = false;
    let frame = 0;
    let last = 0;
    let boost = 0;
    let flip = 1;
    let lastSkew = 0;
    let lastY = window.scrollY;

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!dy) return;
      flip = dy > 0 ? 1 : -1;
      boost = Math.min(boost + Math.abs(dy) * 4, 1500);
    }, { passive: true });

    const tick = (time) => {
      if (!visible || document.hidden || reduce.matches) {
        frame = 0;
        last = 0;
        return;
      }
      const dt = last ? Math.min((time - last) / 1000, .05) : 0;
      last = time;
      boost *= Math.pow(.05, dt);
      tapes.forEach((tape) => {
        if (!tape.setWidth) return;
        const velocity = (tape.speed + boost * (tape.speed / 54)) * flip;
        tape.offset = ((tape.offset - tape.dir * velocity * dt) % tape.setWidth + tape.setWidth) % tape.setWidth;
        render(tape);
      });
      const skew = Math.max(-7, Math.min(7, (boost / 150) * flip * -1));
      if (Math.abs(skew - lastSkew) > .05) {
        lastSkew = skew;
        section.style.setProperty('--bsk-skew', `${skew.toFixed(2)}deg`);
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame && visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        section.classList.toggle('is-offscreen', !visible);
        if (visible) start();
      }, { rootMargin: '80px 0px', threshold: 0 }).observe(section);
    } else {
      visible = true;
    }
    document.addEventListener('visibilitychange', start);

    let resizeTimer = 0;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 160);
    }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    reduce.addEventListener?.('change', () => {
      section.style.setProperty('--bsk-skew', '0deg');
      start();
    });

    layout();
    start();
  })();
