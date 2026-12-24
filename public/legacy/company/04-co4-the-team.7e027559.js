  (() => {
    'use strict';
    const section = document.getElementById('co-team');
    if (!section || section.dataset.coInit === '1') return;
    section.dataset.coInit = '1';
    // Editable: filter labels, in order. Keys match data-group on each person.
    const GROUPS = [
      ['all', 'Everyone'],
      ['leadership', 'Founders'],
      ['dev', 'Shopify & development'],
      ['design', 'Design'],
      ['marketing', 'Marketing & SEO'],
      ['growth', 'Growth']
    ];
    const host = section.querySelector('[data-co-chips]');
    const people = [...section.querySelectorAll('.co-person')];
    const status = section.querySelector('#co-team-count');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = 'all';

    const chips = GROUPS.map(([key, label]) => {
      const n = key === 'all' ? people.length : people.filter((p) => p.dataset.group === key).length;
      if (!n) return null;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'co-chip';
      b.dataset.key = key;
      b.setAttribute('aria-pressed', String(key === active));
      b.append(document.createTextNode(label));
      const count = document.createElement('b');
      count.textContent = String(n);
      b.append(count);
      b.addEventListener('click', () => apply(key));
      host.append(b);
      return b;
    }).filter(Boolean);

    const apply = (key) => {
      if (key === active) return;
      active = key;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.key === key)));
      let shown = 0;
      people.forEach((p) => {
        const on = key === 'all' || p.dataset.group === key;
        p.hidden = !on;
        p.classList.remove('is-entering');
        if (on && !reduce) {
          void p.offsetWidth;
          p.style.setProperty('--d', `${Math.min(shown, 8) * 45}ms`);
          p.classList.add('is-entering');
        }
        if (on) shown += 1;
      });
      if (status) status.textContent = `Showing ${shown} of ${people.length} people`;
    };
  })();
