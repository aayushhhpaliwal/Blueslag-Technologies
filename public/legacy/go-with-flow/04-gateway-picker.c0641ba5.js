  (() => {
    'use strict';
    // name, kind (native/custom), region label
    const GATEWAYS = {
      shopify: ['Shopify Payments', 'native', ''],
      stripe: ['Stripe', 'native', ''],
      paypal: ['PayPal Express', 'native', ''],
      authorize: ['Authorize.net', 'native', ''],
      braintree: ['Braintree', 'native', ''],
      razorpay: ['Razorpay', 'custom', 'India'],
      paystack: ['Paystack', 'custom', 'Africa'],
      mollie: ['Mollie', 'custom', 'Europe']
    };
    const route = document.getElementById('gwf-route');
    if (!route) return;
    const chips = [...document.querySelectorAll('#gwf-gateways .gwf-gw-chip')];
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    const pick = (key) => {
      const [name, kind, region] = GATEWAYS[key];
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.gw === key)));
      route.dataset.kind = kind;
      set('gwf-route-name', 'Renewals on ' + name);
      set('gwf-route-type', kind === 'native' ? 'Native Shopify gateway' : 'Custom · ' + region);
      set('gwf-route-gw', name + ' charges the saved method');
      set('gwf-route-how', kind === 'native' ? 'Through Shopify\u2019s own subscription support' : 'Through a custom Go With Flow integration');
      set('gwf-route-note', kind === 'native'
        ? name + ' works with Shopify subscriptions out of the box. Go With Flow adds the plans, bundles, portal and widget on top.'
        : name + ' is not on Shopify\u2019s native subscription list, so renewals would normally need a payment link every cycle. The custom integration charges them automatically.');
      route.classList.remove('is-swapping');
      void route.offsetWidth;
      route.classList.add('is-swapping');
    };
    chips.forEach((chip) => chip.addEventListener('click', () => pick(chip.dataset.gw)));
  })();
