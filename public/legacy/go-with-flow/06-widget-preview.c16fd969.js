  (() => {
    'use strict';
    const card = document.getElementById('gwf-product');
    const ctrl = document.getElementById('gwf-ctrl');
    if (!card || !ctrl) return;
    const PRICE = 24;
    const SAVE = 10;
    const price = document.getElementById('gwf-price');
    const cart = document.getElementById('gwf-cart');
    const opts = [...card.querySelectorAll('.gwf-opt')];
    const freqs = [...card.querySelectorAll('.gwf-freq button')];
    let cartTimer = 0;

    const choose = (value) => {
      opts.forEach((o) => {
        const on = o.dataset.opt === value;
        o.setAttribute('aria-checked', String(on));
        o.tabIndex = on ? 0 : -1;
      });
      const sub = value === 'sub';
      card.classList.toggle('is-sub', sub);
      const subPrice = (PRICE * (1 - SAVE / 100)).toFixed(2);
      price.innerHTML = sub ? '$' + subPrice + ' <s>$' + PRICE.toFixed(2) + '</s>' : '$' + PRICE.toFixed(2);
    };
    opts.forEach((o, i) => {
      o.addEventListener('click', () => choose(o.dataset.opt));
      o.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const next = opts[(i + 1) % opts.length];
        choose(next.dataset.opt);
        next.focus();
      });
    });
    freqs.forEach((f) => f.addEventListener('click', () => freqs.forEach((x) => x.setAttribute('aria-pressed', String(x === f)))));

    ctrl.querySelectorAll('.gwf-seg').forEach((group) => {
      const buttons = [...group.querySelectorAll('button')];
      buttons.forEach((b) => b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const value = b.dataset.value;
        const key = group.dataset.set;
        if (key === 'radius') card.style.setProperty('--gwf-r', value + 'px');
        else if (key === 'default') choose(value);
        else card.dataset[key] = value;
      }));
    });

    cart.addEventListener('click', () => {
      const sub = card.classList.contains('is-sub');
      const freq = freqs.find((f) => f.getAttribute('aria-pressed') === 'true');
      cart.textContent = sub ? 'Added · ' + freq.dataset.freq.toLowerCase() : 'Added · one-time';
      window.clearTimeout(cartTimer);
      cartTimer = window.setTimeout(() => { cart.textContent = 'Add to cart'; }, 1800);
    });
    choose('sub');
  })();
