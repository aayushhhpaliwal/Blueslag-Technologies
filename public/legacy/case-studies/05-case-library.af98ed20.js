  (() => {
    'use strict';
    const section = document.getElementById('cs-library');
    const data = window.bsCases;
    if (!section || !data || section.dataset.cslInit === '1') return;
    section.dataset.cslInit = '1';

    const PAGE = 9;          // cards shown at first
    const STEP = 6;          // cards added by "Load more"

    const chipsHost = section.querySelector('[data-csl-chips]');
    const grid = section.querySelector('[data-csl-grid]');
    const countEl = section.querySelector('#csl-count');
    const more = section.querySelector('[data-csl-more]');
    const loadBtn = section.querySelector('[data-csl-load]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

    const buildVisual = (c) => {
      const v = document.createElement('div');
      v.setAttribute('aria-hidden', 'true');
      if (c.cover) {
        v.className = 'csl-visual csl-visual--cover';
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = data.coverSrc(c, 720);
        v.append(img);
        return v;   // the cover already carries the brand logo and tag line
      }
      if (c.screenshot) {
        v.className = 'csl-visual csl-visual--shot';
        const phone = document.createElement('div');
        phone.className = 'csl-phone';
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = c.screenshot;
        phone.append(img);
        v.append(phone);
      } else {
        // Square "cover" for cases without an image: badge, the result or quote, and a verified line
        v.className = 'csl-visual csl-visual--review';
        const r = document.createElement('div');
        r.className = 'csl-review';
        const mono = document.createElement('span');
        mono.className = 'csl-review-mono';
        mono.textContent = c.initials;
        r.append(mono);
        if (!c.logo) {
          const badge = document.createElement('span');
          badge.className = 'csl-review-badge';
          badge.textContent = c.initials;
          r.append(badge);
        }
        const main = document.createElement('div');
        main.className = 'csl-review-main';
        if (c.metrics.length) {
          const m = document.createElement('div');
          m.className = 'csl-review-metric';
          const s = document.createElement('strong');
          s.textContent = c.metrics[0].value;
          const l = document.createElement('span');
          l.textContent = c.metrics[0].label;
          m.append(s, l);
          main.append(m);
        } else {
          const p = document.createElement('p');
          const mark = document.createElement('mark');
          mark.textContent = `${c.highlight || c.result}”`;   // the big “ comes from CSS
          p.append(mark);
          main.append(p);
        }
        const foot = document.createElement('div');
        foot.className = 'csl-review-foot';
        const stars = document.createElement('span');
        stars.className = 'csl-stars';
        stars.innerHTML = data.STAR.repeat(5);
        const note = document.createElement('span');
        note.textContent = c.quote ? '5.0 · Verified client review' : 'Verified client result';
        foot.append(stars, note);
        main.append(foot);
        r.append(main);
        v.append(r);
      }
      if (c.logo) {
        const chip = document.createElement('span');
        chip.className = 'csl-logo';
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = c.logo;
        img.addEventListener('error', () => chip.remove(), { once: true });
        chip.append(img);
        v.append(chip);
      }
      if (c.featured || !c.screenshot) {
        const tag = document.createElement('span');
        tag.className = c.featured ? 'csl-tag' : 'csl-tag csl-tag--ghost';
        tag.textContent = c.featured ? 'Featured' : 'Case study';
        v.append(tag);
      }
      return v;
    };

    const items = data.CASES.map((c) => {
      const li = document.createElement('li');
      li.dataset.cats = c.cats.join(' ');
      const card = document.createElement('article');
      card.className = 'csl-card';
      const body = document.createElement('div');
      body.className = 'csl-body';
      const k = document.createElement('span');
      k.className = 'csl-kicker';
      k.textContent = data.catLabel(c);
      const h = document.createElement('h3');
      h.textContent = c.brand;
      const p = document.createElement('p');
      p.className = 'csl-result';
      p.textContent = c.result;
      const scope = document.createElement('ul');
      scope.className = 'csl-scope';
      c.scope.slice(0, 3).forEach((s) => {
        const t = document.createElement('li');
        t.textContent = s;
        scope.append(t);
      });
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'csl-open';
      open.dataset.caseOpen = c.slug;
      open.setAttribute('aria-haspopup', 'dialog');
      open.setAttribute('aria-controls', 'cf-modal');
      open.setAttribute('aria-label', `Open case file: ${c.brand}`);
      open.innerHTML = `Open case file ${ARROW}`;
      body.append(k, h, p, scope, open);
      card.append(buildVisual(c), body);
      li.append(card);
      grid.append(li);
      return { c, li };
    });

    // Filter chips with live counts (a category with no cases is skipped)
    const filters = [['all', 'All work', items.length]].concat(
      Object.entries(data.CATS)
        .map(([key, label]) => [key, label, items.filter((it) => it.c.cats.includes(key)).length])
        .filter(([, , n]) => n > 0)
    );
    let active = 'all';
    let shown = PAGE;

    const matches = () => items.filter((it) => active === 'all' || it.c.cats.includes(active));
    data.currentList = () => matches().map((it) => it.c);

    const render = (animateFrom = 0) => {
      const list = matches();
      items.forEach((it) => { it.li.hidden = true; it.li.classList.remove('is-entering'); });
      list.forEach((it, i) => {
        if (i >= shown) return;
        it.li.hidden = false;
        if (!reduce && i >= animateFrom) {
          it.li.style.setProperty('--d', `${Math.min(i - animateFrom, 8) * 55}ms`);
          void it.li.offsetWidth;
          it.li.classList.add('is-entering');
        }
      });
      const visible = Math.min(shown, list.length);
      countEl.textContent = `Showing ${visible} of ${list.length} case files`;
      more.hidden = visible >= list.length;
      if (!more.hidden) loadBtn.firstChild.textContent = `Load ${Math.min(STEP, list.length - visible)} more case files `;
    };

    const chips = filters.map(([key, label, n]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'csl-chip';
      b.dataset.filter = key;
      b.setAttribute('aria-pressed', String(key === active));
      b.append(document.createTextNode(label));
      const badge = document.createElement('b');
      badge.textContent = String(n);
      b.append(badge);
      b.addEventListener('click', () => {
        if (active === key) return;
        active = key;
        shown = PAGE;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        render(0);
      });
      chipsHost.append(b);
      return b;
    });

    loadBtn.addEventListener('click', () => {
      const from = shown;
      shown += STEP;
      render(from);
      const next = matches()[from];
      if (next) next.li.querySelector('.csl-open').focus({ preventScroll: true });
    });

    render(PAGE);   // first paint without the entrance stagger
  })();
