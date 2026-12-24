(() => {
  const root = document.getElementById('blueslag-hero');
  if (!root || root.dataset.initialized === 'true') return;
  root.dataset.initialized = 'true';

  const stage = root.querySelector('#bh-stage');
  const tabs = [...root.querySelectorAll('[data-scene-btn]')];
  const photoBtns = [...root.querySelectorAll('[data-photo-scene]')];
  const explainerIcon = root.querySelector('#bh-explainer-icon');
  const photoBadge = root.querySelector('#bh-photo-badge');
  const phoneBadge = root.querySelector('#bh-phone-cro-badge');
  const scenes = [
    {
      id: 'product',
      title: 'Product page storytelling',
      sub: 'A focused, responsive shopping experience on every screen.',
      photoTag: 'BEST SELLER · STORY',
      phoneTag: 'Story PDP',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/></svg>'
    },
    {
      id: 'reels',
      title: 'Shoppable reels & InstaFeed',
      sub: 'Turn engaging content into a direct shopping journey.',
      photoTag: '9:16 REEL ENABLED',
      phoneTag: 'Shop Reel',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 16 12 10 15 10 9"/></svg>'
    },
    {
      id: 'reviews',
      title: 'Social proof that builds trust',
      sub: 'Put reviews and authentic customer stories near decisions.',
      photoTag: '4.9★ VERIFIED PROOF',
      phoneTag: '4.9★ Proof',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    },
    {
      id: 'upsells',
      title: 'Smart bundles & welcome offers',
      sub: 'Thoughtful product recommendations, without clutter.',
      photoTag: 'BUNDLE OFFER READY',
      phoneTag: 'Save 15%',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><rect x="2" y="7" width="20" height="5" rx="1"/><path d="M12 22V7"/></svg>'
    },
    {
      id: 'checkout',
      title: 'Sticky ATC & fast checkout',
      sub: 'Keep the next step simple and accessible on mobile.',
      photoTag: 'EXPRESS STICKY ATC',
      phoneTag: 'Fast Pay',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>'
    }
  ];
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const AUTOPLAY_MS = 5200;
  root.style.setProperty('--bh-autoplay', `${AUTOPLAY_MS}ms`);
  let active = 0;
  let pausedUntil = 0;
  let wasPaused = false;
  let toastTimer;
  let autoTimer;
  const timers = [];
  const $ = (sel) => root.querySelector(sel);
  const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const pause = () => { pausedUntil = Date.now() + 12000; root.classList.add('is-paused'); wasPaused = true; };

  const announce = (text) => {
    const toast = $('#bh-toast');
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  };

  /* ---------- Scenes & autoplay ---------- */
  const restartProgress = () => {
    tabs.forEach((t) => t.classList.remove('is-running'));
    if (reduceMotion) return;
    const tab = tabs[active];
    void tab.offsetWidth;
    tab.classList.add('is-running');
  };
  const isPaused = () => document.hidden || Date.now() < pausedUntil || stage.matches(':hover') || stage.contains(document.activeElement);
  const schedule = (delay = AUTOPLAY_MS) => {
    clearTimeout(autoTimer);
    if (!reduceMotion) autoTimer = setTimeout(tick, delay);
  };
  const tick = () => {
    if (isPaused()) { wasPaused = true; root.classList.add('is-paused'); schedule(700); return; }
    root.classList.remove('is-paused');
    if (wasPaused) { wasPaused = false; restartProgress(); schedule(); return; }
    closeDrawer();
    showScene(active + 1);
  };

  const showScene = (index, userInitiated = false) => {
    active = (index + scenes.length) % scenes.length;
    const scene = scenes[active];
    root.dataset.scene = scene.id;
    root.querySelectorAll('.bh-scene-float').forEach((panel) => {
      panel.setAttribute('aria-hidden', String(panel.dataset.for !== scene.id));
    });
    $('#bh-scene-title').textContent = scene.title;
    $('#bh-scene-sub').textContent = scene.sub;
    if (explainerIcon) explainerIcon.innerHTML = scene.icon;
    if (photoBadge) photoBadge.innerHTML = `${scene.icon}<span>${scene.photoTag}</span>`;
    if (phoneBadge) phoneBadge.innerHTML = `${scene.icon}<span>${scene.phoneTag}</span>`;
    $('.bh-stage-counter').textContent = `${String(active + 1).padStart(2, '0')} / 05`;
    tabs.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.sceneBtn === scene.id)));
    photoBtns.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.photoScene === scene.id)));
    if (userInitiated) pause();
    restartProgress();
    schedule();
  };

  tabs.forEach((button, index) => button.addEventListener('click', () => showScene(index, true)));
  photoBtns.forEach((button) => {
    const idx = scenes.findIndex((s) => s.id === button.dataset.photoScene);
    if (idx !== -1) button.addEventListener('click', () => showScene(idx, true));
  });

  /* ---------- Variants (size) ---------- */
  const SIZES = { '30': { price: 1290, compare: 1590 }, '50': { price: 1890, compare: 2390 } };
  const sizeKey = () => `serum-${root.dataset.size || '30'}`;
  const applySize = (size) => {
    root.dataset.size = size;
    const v = SIZES[size];
    root.querySelectorAll('.bh-size').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === size)));
    $('.bh-size-label').textContent = `${size} ml`;
    $('#bh-price').textContent = inr(v.price);
    $('#bh-compare').textContent = inr(v.compare);
    $('#bh-discount').textContent = `SAVE ${Math.round((1 - v.price / v.compare) * 100)}%`;
    $('#bh-emi').textContent = inr(Math.ceil(v.price / 3));
    $('#bh-phone-price').textContent = inr(v.price);
    $('#bh-phone-compare').textContent = inr(v.compare);
    $('#bh-sticky-atc').textContent = `Add to cart · ${inr(v.price)}`;
  };
  root.querySelectorAll('.bh-size').forEach((button) => button.addEventListener('click', () => {
    applySize(button.dataset.size);
    pause();
  }));

  /* ---------- Cart drawer, offers & checkout ---------- */
  const FREE_SHIP = 999;
  const GIFT_AT = 2500;
  const SHIP_FEE = 99;
  const WELCOME_RATE = 0.10;
  const UPI_OFF = 50;
  const serumIcon = '<img src="' + SH_IMG.render + '" alt="" width="880" height="491" decoding="async">';
  const creamIcon = '<img class="is-cream" src="' + SH_IMG.packshot + '" alt="" width="760" height="567" decoding="async">';
  const giftIcon = '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="15" width="22" height="14" rx="2" fill="#e9d6bd" stroke="#b39472"/><rect x="5" y="11" width="26" height="5" rx="1.5" fill="#d9c0a1" stroke="#b39472"/><path d="M18 11v18" stroke="#2f7d4d" stroke-width="2.4"/><path d="M18 11c-3-5-8-4-7-1s7 1 7 1c0 0 6 2 7-1s-4-4-7 1Z" fill="none" stroke="#2f7d4d" stroke-width="1.6"/></svg>';
  const products = {
    'serum-30': { name: 'Hydra-Glow Serum', price: 1290, compare: 1590, icon: serumIcon, variant: () => '30 ml' },
    'serum-50': { name: 'Hydra-Glow Serum', price: 1890, compare: 2390, icon: serumIcon, variant: () => '50 ml · Best value' },
    cream: { name: 'Barrier Repair Cream', price: 764, compare: 899, icon: creamIcon, variant: () => '50 g · Bundle 15% off' }
  };
  const cart = { 'serum-30': 0, 'serum-50': 0, cream: 0 };
  const cartQty = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const serumQty = () => cart['serum-30'] + cart['serum-50'];
  const state = { coupon: false, pay: 'upi', pdpQty: 1, pin: '452001' };
  const drawer = $('#bh-drawer');
  const scrim = $('#bh-drawer-scrim');
  const lines = $('#bh-lines');

  const etaFor = (pin) => {
    const eta = new Date();
    eta.setDate(eta.getDate() + (String(pin).startsWith('4') ? 2 : 4));
    return eta.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const totals = () => {
    const qty = cartQty();
    const merch = Object.keys(cart).reduce((sum, key) => sum + cart[key] * products[key].price, 0);
    const compare = Object.keys(cart).reduce((sum, key) => sum + cart[key] * products[key].compare, 0);
    const welcome = state.coupon ? Math.round(merch * WELCOME_RATE) : 0;
    const shipping = !qty || merch >= FREE_SHIP ? 0 : SHIP_FEE;
    const prepaid = qty && state.pay === 'upi' ? UPI_OFF : 0;
    const gift = merch >= GIFT_AT;
    return { qty, merch, compare, welcome, shipping, prepaid, gift, cartTotal: merch - welcome, payTotal: merch - welcome - prepaid + shipping };
  };

  const setView = (view) => { drawer.dataset.view = view; };
  const openDrawer = (view = 'cart') => {
    setView(view);
    drawer.classList.add('is-open');
    scrim.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.inert = false;
    root.classList.add('drawer-open');
    salespop?.classList.remove('is-visible');
  };
  function closeDrawer() {
    if (!drawer.classList.contains('is-open')) return;
    const hadFocus = drawer.contains(document.activeElement);
    if (drawer.dataset.view === 'done') resetOrder();
    drawer.classList.remove('is-open');
    scrim.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    root.classList.remove('drawer-open');
    if (hadFocus) $('.bh-cart-trigger')?.focus();
  }

  const lineHtml = (key) => {
    const p = products[key];
    return `<div class="bh-line">
      <span class="bh-line-thumb">${p.icon}</span>
      <span class="bh-line-info">${p.name}<small>${p.variant()}</small>
        <span class="bh-qty"><button type="button" data-line="${key}" data-delta="-1" aria-label="Decrease ${p.name} quantity">−</button><span>${cart[key]}</span><button type="button" data-line="${key}" data-delta="1" aria-label="Increase ${p.name} quantity">+</button></span>
      </span>
      <span class="bh-line-price">${inr(p.price * cart[key])}<s>${inr(p.compare * cart[key])}</s></span>
    </div>`;
  };

  function renderCart() {
    const t = totals();
    root.querySelectorAll('.bh-cart-count').forEach((el) => {
      if (el.textContent !== String(t.qty)) {
        el.textContent = t.qty;
        el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
      }
    });
    $('#bh-drawer-count').textContent = `(${t.qty})`;

    // Tiered rewards: free shipping → free gift
    $('#bh-reward-fill').style.width = `${Math.min(t.merch / GIFT_AT, 1) * 100}%`;
    $('#bh-reward-text').innerHTML = t.merch < FREE_SHIP
      ? `Add <b>${inr(FREE_SHIP - t.merch)}</b> for free shipping`
      : t.merch < GIFT_AT
        ? `Free shipping unlocked · <b>${inr(GIFT_AT - t.merch)}</b> away from a free gift`
        : '<b>Free shipping + free gift</b> unlocked';

    // Line items, free gift, in-cart upsell
    const keys = Object.keys(cart).filter((key) => cart[key] > 0);
    let html = keys.length ? keys.map(lineHtml).join('') : '<div class="bh-empty">Your cart is empty</div>';
    if (t.gift) {
      html += `<div class="bh-line is-gift"><span class="bh-line-thumb">${giftIcon}</span><span class="bh-line-info">Travel Gel Cleanser<span class="bh-gift-tag">Free gift</span></span><span class="bh-line-price">FREE<s>₹350</s></span></div>`;
    }
    if (serumQty() > 0 && cart.cream === 0) {
      html += `<div class="bh-rec">
        <span class="bh-rec-label">Pairs well with</span>
        <div class="bh-rec-row"><span class="bh-line-thumb">${creamIcon}</span><span class="bh-line-info">Barrier Repair Cream<small>${inr(products.cream.price)} · <s>${inr(products.cream.compare)}</s></small></span><button type="button" class="bh-rec-add" data-rec="cream">+ Add</button></div>
      </div>`;
    }
    lines.innerHTML = html;

    // Coupon row
    $('#bh-coupon').innerHTML = !t.qty ? '' : state.coupon
      ? `<div class="bh-coupon-chip"><span>🏷</span><b>WELCOME10</b> applied<em>−${inr(t.welcome)}</em><button type="button" data-coupon-remove aria-label="Remove code">×</button></div>`
      : '<button type="button" class="bh-coupon-cta" data-coupon-open><span>🏷</span>First order? Get 10% off<b>Unlock code</b></button>';

    // Footer
    const savings = t.compare - t.merch + t.welcome;
    $('#bh-subtotal').textContent = inr(t.cartTotal);
    const note = $('#bh-subtotal-note');
    note.textContent = savings > 0 ? `You save ${inr(savings)}` : 'Taxes included';
    note.classList.toggle('bh-subtotal-save', savings > 0);
    $('#bh-checkout-label').textContent = t.qty ? `Checkout · ${inr(t.cartTotal)}` : 'Checkout';

    renderCheckout(t);
  }

  function renderCheckout(t = totals()) {
    const row = (label, value, cls = '') => `<div class="${cls}"><span>${label}</span><span>${value}</span></div>`;
    $('#bh-co-summary').innerHTML = [
      row(`Items (${t.qty})`, inr(t.merch)),
      t.welcome ? row('WELCOME10', `−${inr(t.welcome)}`, 'is-save') : '',
      t.prepaid ? row('UPI prepaid offer', `−${inr(t.prepaid)}`, 'is-save') : '',
      row('Shipping', t.shipping ? inr(t.shipping) : 'FREE', t.shipping ? '' : 'is-save'),
      row('Total', inr(t.payTotal), 'is-total')
    ].join('');
    $('#bh-pay-label').textContent = state.pay === 'cod' ? `Place COD order · ${inr(t.payTotal)}` : `Pay ${inr(t.payTotal)}`;
    $('#bh-co-pin').textContent = state.pin;
    $('#bh-co-eta').textContent = etaFor(state.pin);
    root.querySelectorAll('[data-pay]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.pay === state.pay)));
  }

  function resetOrder() {
    Object.keys(cart).forEach((k) => { cart[k] = 0; });
    setView('cart');
    renderCart();
  }

  lines.addEventListener('click', (event) => {
    const rec = event.target.closest('[data-rec]');
    if (rec) { addToDemoCart(rec.dataset.rec); return; }
    const btn = event.target.closest('[data-line]');
    if (!btn) return;
    const key = btn.dataset.line;
    cart[key] = Math.max(0, Math.min(9, cart[key] + Number(btn.dataset.delta)));
    renderCart();
    pause();
  });
  $('#bh-coupon').addEventListener('click', (event) => {
    if (event.target.closest('[data-coupon-open]')) openOffer();
    if (event.target.closest('[data-coupon-remove]')) { setCoupon(false); announce('Code WELCOME10 removed'); }
    pause();
  });

  function addToDemoCart(key = sizeKey(), units = 1) {
    cart[key] = Math.min(9, cart[key] + units);
    renderCart();
    openDrawer('cart');
    const qty = cartQty();
    announce(`${products[key].name}${units > 1 ? ` ×${units}` : ''} added · ${qty} item${qty === 1 ? '' : 's'} in cart`);
    pause();
    if (key.startsWith('serum')) showScene(3, true);
  }

  // PDP quantity
  root.querySelectorAll('[data-pdp-qty]').forEach((b) => b.addEventListener('click', () => {
    state.pdpQty = Math.max(1, Math.min(9, state.pdpQty + Number(b.dataset.pdpQty)));
    $('#bh-pdp-qty').textContent = state.pdpQty;
    pause();
  }));

  root.querySelectorAll('.bh-add-cart').forEach((button) => button.addEventListener('click', () => {
    if (button.classList.contains('is-loading')) return;
    if (!button.classList.contains('bh-add-button')) { addToDemoCart(sizeKey()); return; }
    button.classList.add('is-loading');
    pause();
    setTimeout(() => {
      button.classList.remove('is-loading');
      button.classList.add('is-done');
      addToDemoCart(sizeKey(), state.pdpQty);
      setTimeout(() => button.classList.remove('is-done'), 1400);
    }, reduceMotion ? 0 : 550);
  }));

  // Buy now → skip the cart, straight to one-page checkout
  $('#bh-buynow')?.addEventListener('click', () => {
    if (!serumQty()) cart[sizeKey()] = state.pdpQty;
    renderCart();
    openDrawer('checkout');
    announce('Express checkout · address & payment pre-filled');
    showScene(4, true);
  });

  $('#bh-add-upsell')?.addEventListener('click', () => addToDemoCart('cream'));
  root.querySelectorAll('.bh-cart-trigger').forEach((button) => button.addEventListener('click', () => {
    renderCart();
    openDrawer(drawer.dataset.view === 'done' ? 'done' : 'cart');
    pause();
  }));
  root.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => { closeDrawer(); pause(); }));
  scrim?.addEventListener('click', () => { closeDrawer(); pause(); });

  $('#bh-drawer-checkout')?.addEventListener('click', () => {
    if (!cartQty()) { announce('Add an item to check out'); return; }
    renderCheckout();
    setView('checkout');
    showScene(4, true);
  });
  $('#bh-co-back')?.addEventListener('click', () => { setView('cart'); pause(); });
  root.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => {
    state.pay = b.dataset.pay;
    renderCheckout();
    pause();
  }));
  $('#bh-pay-btn')?.addEventListener('click', () => {
    const btn = $('#bh-pay-btn');
    const t = totals();
    if (!t.qty || btn.classList.contains('is-loading')) return;
    btn.classList.add('is-loading');
    $('#bh-pay-label').textContent = state.pay === 'upi' ? 'Waiting for UPI approval…' : 'Processing…';
    pause();
    setTimeout(() => {
      btn.classList.remove('is-loading');
      $('#bh-done-meta').textContent = `#FM${10480 + Math.floor(Math.random() * 90)} · ${inr(t.payTotal)} · Arriving ${etaFor(state.pin)}`;
      $('#bh-done-points').textContent = Math.round(t.payTotal / 10);
      setView('done');
      announce(state.pay === 'cod' ? 'COD order placed · Demo only' : 'Payment successful · Demo only');
    }, reduceMotion ? 200 : 1300);
  });
  $('#bh-done-btn')?.addEventListener('click', () => { closeDrawer(); pause(); });

  /* ---------- Welcome offer ---------- */
  const offer = $('#bh-offer');
  const offerTab = $('#bh-offer-tab');
  function setCoupon(on) {
    state.coupon = on;
    offerTab.classList.toggle('is-applied', on);
    $('#bh-offer-tab-label').textContent = on ? '10% off applied' : 'Get 10% off';
    renderCart();
  }
  function openOffer() {
    offer.dataset.step = state.coupon ? 'code' : 'form';
    offer.classList.add('is-open');
    offer.setAttribute('aria-hidden', 'false');
    offer.inert = false;
    pause();
  }
  function closeOffer() {
    if (!offer.classList.contains('is-open')) return false;
    offer.classList.remove('is-open');
    offer.setAttribute('aria-hidden', 'true');
    offer.inert = true;
    return true;
  }
  offerTab?.addEventListener('click', openOffer);
  root.querySelectorAll('[data-offer-close]').forEach((b) => b.addEventListener('click', () => { closeOffer(); pause(); }));
  offer?.addEventListener('click', (event) => { if (event.target === offer) closeOffer(); });
  const offerPhone = $('#bh-offer-phone');
  offerPhone?.addEventListener('input', () => { offerPhone.value = offerPhone.value.replace(/[^\d ]/g, '').slice(0, 11); });
  $('#bh-offer-claim')?.addEventListener('click', () => {
    if (offerPhone.value.replace(/\D/g, '').length !== 10) { announce('Enter a 10-digit mobile number'); offerPhone.focus(); return; }
    setCoupon(true);
    offer.dataset.step = 'code';
    announce('WELCOME10 unlocked · 10% off applied');
  });
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!closeOffer()) closeDrawer();
  });

  /* ---------- Wishlist & gallery ---------- */
  const wish = $('#bh-wish');
  wish?.addEventListener('click', () => {
    const on = wish.getAttribute('aria-pressed') !== 'true';
    wish.setAttribute('aria-pressed', String(on));
    announce(on ? 'Saved to wishlist · Back-in-stock alerts on' : 'Removed from wishlist');
    pause();
  });

  /* ---------- PIN / delivery estimate ---------- */
  const pinInput = $('#bh-pin');
  const delivery = $('#bh-delivery');
  const storeInfo = $('.bh-store-info');
  const checkPin = () => {
    const pin = pinInput.value.trim();
    const valid = /^[1-9]\d{5}$/.test(pin);
    pinInput.classList.toggle('is-error', !valid);
    storeInfo.classList.add('has-delivery');
    delivery.className = `bh-delivery ${valid ? 'is-ok' : 'is-error'}`;
    if (valid) {
      state.pin = pin;
      renderCheckout();
      delivery.textContent = `✓ Delivery by ${etaFor(pin)} · COD available`;
    } else {
      delivery.textContent = 'Enter a valid 6-digit PIN code';
    }
    pause();
  };
  $('#bh-checkpin')?.addEventListener('click', checkPin);
  pinInput?.addEventListener('keydown', (event) => { if (event.key === 'Enter') checkPin(); });
  pinInput?.addEventListener('input', () => { pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 6); });

  /* ---------- Live signals ---------- */
  const viewers = $('#bh-viewers');
  let viewerCount = 18;
  timers.push(setInterval(() => {
    if (document.hidden) return;
    viewerCount = Math.max(12, Math.min(29, viewerCount + Math.round(Math.random() * 4 - 2)));
    if (viewers) viewers.textContent = viewerCount;
  }, 3800));

  const countdown = $('#bh-countdown');
  const updateCountdown = () => {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setHours(18, 0, 0, 0);
    if (now >= cutoff) cutoff.setDate(cutoff.getDate() + 1);
    const s = Math.floor((cutoff - now) / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    if (countdown) countdown.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  updateCountdown();
  timers.push(setInterval(updateCountdown, 1000));

  const salespop = $('#bh-salespop');
  const buyers = [
    ['Ananya in Pune', 'bought Hydra-Glow Serum · 2m ago'],
    ['Rohan in Jaipur', 'bought Serum + Cream · 6m ago'],
    ['Meera in Bengaluru', 'bought Serum 50 ml · 11m ago'],
    ['Kabir in Indore', 'bought Barrier Cream · 18m ago'],
    ['Ishita in Mumbai', 'bought Hydra-Glow Serum · 24m ago']
  ];
  let buyerIndex = 0;
  const cycleSalesPop = () => {
    if (!salespop || document.hidden) return;
    const [who, what] = buyers[buyerIndex++ % buyers.length];
    $('#bh-salespop-who').textContent = who;
    $('#bh-salespop-what').textContent = what;
    salespop.classList.add('is-visible');
    setTimeout(() => salespop.classList.remove('is-visible'), 4200);
  };
  if (!reduceMotion) {
    timers.push(setTimeout(cycleSalesPop, 2500));
    timers.push(setInterval(cycleSalesPop, 11000));
  }

  /* ---------- PageSpeed ring ---------- */
  const perfBar = $('#bh-perf-bar');
  const perfScore = $('#bh-perf-score');
  const runPerf = () => {
    if (!perfBar) return;
    perfBar.style.strokeDasharray = '98 100';
    if (reduceMotion) return;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min((t - start) / 1400, 1);
      perfScore.textContent = Math.round(98 * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { runPerf(); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(root);
  } else {
    runPerf();
  }

  /* ---------- Interaction & tilt ---------- */
  stage?.addEventListener('pointerenter', pause);
  stage?.addEventListener('focusin', pause);

  if (stage && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    stage.addEventListener('pointermove', (event) => {
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      stage.style.setProperty('--bh-rotate-x', `${(-y * 8).toFixed(2)}deg`);
      stage.style.setProperty('--bh-rotate-y', `${(x * 10).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      stage.style.setProperty('--bh-rotate-x', '0deg');
      stage.style.setProperty('--bh-rotate-y', '0deg');
    });
  }

  renderCart();
  showScene(0);
  window.addEventListener('pagehide', () => {
    clearTimeout(autoTimer);
    timers.forEach((id) => { clearInterval(id); clearTimeout(id); });
  }, { once: true });
})();
