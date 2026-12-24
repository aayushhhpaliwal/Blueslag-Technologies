  (() => {
    'use strict';
    const list = document.getElementById('gwf-faq-list');
    if (!list) return;
    const items = [...list.querySelectorAll('.gwf-faq-item')];
    items.forEach((item) => {
      const q = item.querySelector('.gwf-faq-q');
      q.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach((other) => {
          const on = other === item && open;
          other.classList.toggle('is-open', on);
          other.querySelector('.gwf-faq-q').setAttribute('aria-expanded', String(on));
        });
      });
    });
  })();
