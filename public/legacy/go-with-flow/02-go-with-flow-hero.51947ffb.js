  (() => {
    'use strict';
    // Sample renewals for the hero feed (illustrative, not customer data)
    const FEED = [
      ['SP', 'Single-origin coffee beans', 'Every month · Shopify Payments'],
      ['PP', 'Puppy treats bundle', 'Every 2 weeks · PayPal Express'],
      ['AN', 'Weekly meal kit', 'Every week · Authorize.net'],
      ['BT', 'Vitamin C serum', 'Every 2 months · Braintree'],
      ['RZ', 'Protein powder, prepaid 3 months', 'Prepaid · Razorpay'],
      ['MO', 'Herbal tea subscription', 'Every month · Mollie'],
      ['PS', 'Snack box, pick any 6', 'Every month · Paystack'],
      ['ST', 'Cold brew concentrate', 'Every 2 weeks · Stripe']
    ];
    const list = document.getElementById('gwf-feed-list');
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let order = 1045;
    let index = 0;
    let timer = 0;
    const tick = () => {
      const [code, item, plan] = FEED[index % FEED.length];
      index += 1;
      order += 1;
      const row = document.createElement('li');
      row.className = 'gwf-feed-row is-new';
      row.innerHTML = '<span class="gwf-feed-ico"></span><span class="gwf-feed-main"><b></b><span></span></span><span class="gwf-paid">Paid</span>';
      row.querySelector('.gwf-feed-ico').textContent = code;
      row.querySelector('.gwf-feed-main b').textContent = '#' + order + ' · ' + item;
      row.querySelector('.gwf-feed-main span').textContent = plan;
      list.prepend(row);
      while (list.children.length > 4) list.lastElementChild.remove();
    };
    const start = () => { if (!timer) timer = window.setInterval(tick, 2600); };
    const stop = () => { window.clearInterval(timer); timer = 0; };
    let inView = !('IntersectionObserver' in window);
    const sync = () => (inView && !document.hidden ? start() : stop());
    if (!inView) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => { inView = entry.isIntersecting; });
        sync();
      }, { threshold: .2 }).observe(list);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  })();
