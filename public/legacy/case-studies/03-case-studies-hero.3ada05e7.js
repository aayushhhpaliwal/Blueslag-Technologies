  (() => {
    'use strict';
    const hero = document.getElementById('cs-hero');
    const data = window.bsCases;
    if (!hero || !data) return;

    // Transparent nav while this dark hero is on screen
    const siteNav = document.querySelector('.nav');
    if (siteNav && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        siteNav.classList.toggle('nav-over-contact', entry.isIntersecting);
      }).observe(hero);
    }

    // Editable: cases shown in the hero stack, in order (slugs from C0 case data).
    // Every file here has a case-study cover (cover: in C0).
    const HERO_FILES = [
      'aavira',
      'silicomolds',
      'poshtik',
      'tavixa',
      'smitam',
      'bamboo-india',
      'lens-2-kart',
      'inktle',
      'cosmetic-kingdom',
      'zynora-world'
    ];

    const stack = hero.querySelector('[data-cs-stack]');
    const rail = hero.querySelector('[data-cs-rail]');
    const railLabel = hero.querySelector('[data-cs-rail-label]');
    const shuffle = hero.querySelector('[data-cs-shuffle]');
    const counter = hero.querySelector('[data-cs-stack-count]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const files = HERO_FILES.map((slug) => data.bySlug.get(slug)).filter(Boolean);
    if (!stack || !files.length) return;

    const face = (c) => {
      const top = document.createElement('span');
      top.className = 'cs-file-top';
      if (c.metrics.length) {
        const m = c.metrics[0];
        top.innerHTML = '<span class="cs-face-metric"><span><b></b><span></span></span>'
          + '<span class="cs-bars" aria-hidden="true"><span><i style="height:24px"></i><small>Start</small></span><span><i style="height:96px"></i><small>Month 3</small></span></span></span>';
        top.querySelector('b').textContent = m.value;
        top.querySelector('b + span').textContent = m.label;
      } else if (c.cover) {
        top.innerHTML = '<span class="cs-face-cover"><img alt="" decoding="async" loading="lazy"></span>';
        top.querySelector('img').src = data.coverSrc(c, 720);
      } else if (c.screenshot) {
        top.innerHTML = '<span class="cs-face-shot"><span class="cs-mini-phone"><img alt="" decoding="async" loading="lazy"></span></span>';
        top.querySelector('img').src = c.screenshot;
      } else {
        top.innerHTML = '<span class="cs-face-review"><span class="cs-mini-stars" aria-hidden="true"></span><p></p></span>';
        top.querySelector('.cs-mini-stars').innerHTML = data.STAR.repeat(5);
        if (c.logo) {
          const chip = document.createElement('span');
          chip.className = 'cs-logo-chip';
          const img = document.createElement('img');
          img.alt = '';
          img.src = c.logo;
          chip.append(img);
          top.querySelector('.cs-face-review').prepend(chip);
        }
        if (c.initials) {
          const mark = document.createElement('span');
          mark.className = 'cs-face-mark';
          mark.setAttribute('aria-hidden', 'true');
          mark.textContent = c.initials;
          top.querySelector('.cs-face-review').prepend(mark);
        }
        const p = top.querySelector('p');
        p.textContent = `“${c.highlight || c.result}”`;
      }
      return top;
    };

    const cards = files.map((c, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cs-file';
      btn.dataset.caseOpen = c.slug;
      btn.dataset.pos = String(i);
      btn.setAttribute('aria-label', `Open case file: ${c.brand}`);
      const tab = document.createElement('span');
      tab.className = 'cs-file-tab';
      tab.innerHTML = '<i aria-hidden="true"></i>';
      tab.append(document.createTextNode(`CASE FILE ${String(i + 1).padStart(2, '0')}`));
      const bodyEl = document.createElement('span');
      bodyEl.className = 'cs-file-body';
      const k = document.createElement('small');
      k.textContent = data.catLabel(c);
      const t = document.createElement('strong');
      t.textContent = c.brand;
      const e = document.createElement('em');
      e.textContent = 'Open the case file →';
      bodyEl.append(k, t, e);
      const openPill = document.createElement('span');
      openPill.className = 'cs-file-open';
      openPill.setAttribute('aria-hidden', 'true');
      openPill.innerHTML = 'Open case file <svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10"/></svg>';
      btn.append(tab, face(c), openPill, bodyEl);
      if (i > 0) btn.tabIndex = -1;
      stack.append(btn);
      return btn;
    });

    let front = 0;
    let timer = 0;
    let paused = false;
    let visible = false;
    const wrap = hero.querySelector('.cs-stack-wrap');

    // One rail pill per case
    const pills = files.map((c, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Show case file ${i + 1}: ${c.brand}`);
      b.addEventListener('click', () => { go(i); schedule(); });
      li.append(b);
      if (rail) rail.append(li);
      return b;
    });

    const layout = () => {
      cards.forEach((card, i) => {
        const pos = (i - front + cards.length) % cards.length;
        card.dataset.pos = String(Math.min(pos, 3));
        card.tabIndex = pos === 0 ? 0 : -1;
        card.setAttribute('aria-hidden', String(pos !== 0));
      });
      pills.forEach((b, i) => {
        if (i === front) {
          // Re-insert the active state so the fill animation restarts
          b.removeAttribute('aria-current');
          void b.offsetWidth;
          b.setAttribute('aria-current', 'true');
        } else {
          b.removeAttribute('aria-current');
        }
      });
      if (railLabel) {
        railLabel.textContent = '';
        const name = document.createElement('b');
        name.textContent = files[front].brand;
        railLabel.append(name, document.createTextNode(` · ${data.catLabel(files[front]).split(' · ')[0]}`));
      }
      if (counter) counter.textContent = `${String(front + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    };

    const go = (index) => {
      if (index === front) return;
      const leaving = cards[front];
      if (!reduce) {
        leaving.classList.add('is-leaving');
        setTimeout(() => leaving.classList.remove('is-leaving'), 420);
      }
      front = (index + cards.length) % cards.length;
      layout();
    };
    const next = () => go(front + 1);

    const schedule = () => {
      clearInterval(timer);
      timer = 0;
      const running = !(reduce || paused || !visible || document.hidden || cards.length < 2);
      wrap.classList.toggle('is-paused', !running);
      wrap.classList.toggle('is-still', reduce);
      if (!running) return;
      // Restart the active pill's fill so it lines up with the timer
      const active = pills[front];
      if (active) { active.removeAttribute('aria-current'); void active.offsetWidth; active.setAttribute('aria-current', 'true'); }
      timer = setInterval(next, 4200);
    };

    if (shuffle) shuffle.addEventListener('click', () => { next(); schedule(); });
    wrap.addEventListener('pointerenter', () => { paused = true; schedule(); });
    wrap.addEventListener('pointerleave', () => { paused = false; schedule(); });
    wrap.addEventListener('focusin', () => { paused = true; schedule(); });
    wrap.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && wrap.contains(event.relatedTarget)) return;
      paused = false;
      schedule();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, { threshold: .2 }).observe(stack);
    } else {
      visible = true;
    }
    document.addEventListener('visibilitychange', schedule);
    layout();
    schedule();
  })();
