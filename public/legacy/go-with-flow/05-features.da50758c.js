  (() => {
    'use strict';
    const root = document.getElementById('gwf-features');
    if (!root) return;

    // Tabs (arrow keys move between tabs)
    const tabs = [...root.querySelectorAll('.gwf-ft-tab')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      if (window.matchMedia('(max-width: 860px)').matches) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        if (event.key === 'Home') { event.preventDefault(); select(tabs[0], true); }
        else if (event.key === 'End') { event.preventDefault(); select(tabs[tabs.length - 1], true); }
        else if (step) { event.preventDefault(); select(tabs[(i + step + tabs.length) % tabs.length], true); }
      });
    });

    // Build Your Own Box: pick up to 4
    const boxItems = [...root.querySelectorAll('.gwf-box-item')];
    const count = document.getElementById('gwf-box-count');
    const meter = document.getElementById('gwf-box-meter');
    const MAX = 4;
    const updateBox = () => {
      const picked = boxItems.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
      count.textContent = String(picked);
      meter.style.setProperty('--gwf-fill', (picked / MAX) * 100 + '%');
      boxItems.forEach((b) => {
        if (b.hasAttribute('data-sold-out')) return;
        b.disabled = picked >= MAX && b.getAttribute('aria-pressed') !== 'true';
      });
    };
    boxItems.forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      updateBox();
    }));
    updateBox();

    // Quantity breaks: sample unit price $24.00
    const UNIT = 24;
    const qtys = [...root.querySelectorAll('.gwf-qty')];
    const total = document.getElementById('gwf-qty-total');
    qtys.forEach((q) => q.addEventListener('click', () => {
      qtys.forEach((x) => x.setAttribute('aria-pressed', String(x === q)));
      const value = Number(q.dataset.qty) * UNIT * (1 - Number(q.dataset.off) / 100);
      total.textContent = '$' + value.toFixed(2);
    }));
  })();
