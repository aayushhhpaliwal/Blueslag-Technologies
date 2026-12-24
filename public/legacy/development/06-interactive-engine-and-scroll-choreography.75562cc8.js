(() => {
  const reduceMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const setText = (sel, txt) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = txt;
  };

  // 1. Header Mega Menu & Mobile Drawer
  const siteNav = document.querySelector('.nav');
  const menu = document.getElementById('menuToggle');
  const nav = document.getElementById('navlinks');

  const setMenuOpen = (isOpen) => {
    if (!menu || !nav) return;
    nav.classList.toggle('open', isOpen);
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-expanded', String(isOpen));
  };

  const desktopNavQuery = window.matchMedia('(min-width: 1121px)');
  const fineHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  let dropCloseTimer = 0;

  const setDropOpen = (drop, isOpen) => {
    if (!drop) return;
    drop.classList.toggle('open', isOpen);
    const toggle = drop.querySelector(':scope > button');
    if (toggle) toggle.setAttribute('aria-expanded', String(isOpen));
  };

  const closeDrops = () => {
    if (dropCloseTimer) {
      clearTimeout(dropCloseTimer);
      dropCloseTimer = 0;
    }
    if (!siteNav) return;
    siteNav.querySelectorAll('.navdrop.open').forEach((drop) => setDropOpen(drop, false));
  };

  if (menu && nav) {
    menu.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a, [data-contact-popup-trigger]').forEach((item) => {
      item.addEventListener('click', () => {
        setMenuOpen(false);
        closeDrops();
        if (item instanceof HTMLElement) item.blur();
      });
    });
  }

  document.querySelectorAll('.navdrop').forEach((drop) => {
    const button = drop.querySelector(':scope > button');
    const panel = drop.querySelector(':scope > .dropdown');
    if (!button) return;

    const keepOpen = () => {
      if (!desktopNavQuery.matches || !fineHoverQuery.matches) return;
      if (dropCloseTimer) {
        clearTimeout(dropCloseTimer);
        dropCloseTimer = 0;
      }
      setDropOpen(drop, true);
    };

    const scheduleClose = () => {
      if (!desktopNavQuery.matches || !fineHoverQuery.matches) return;
      if (dropCloseTimer) clearTimeout(dropCloseTimer);
      dropCloseTimer = setTimeout(() => {
        dropCloseTimer = 0;
        setDropOpen(drop, false);
      }, 220);
    };

    drop.addEventListener('pointerenter', keepOpen);
    drop.addEventListener('pointerleave', scheduleClose);
    if (panel) {
      panel.addEventListener('pointerenter', keepOpen);
      panel.addEventListener('pointerleave', scheduleClose);
    }

    button.addEventListener('click', () => {
      const willOpen = !drop.classList.contains('open');
      closeDrops();
      setDropOpen(drop, willOpen);
    });
  });

  if (siteNav) {
    document.addEventListener('click', (event) => {
      if (event.target instanceof Node && !siteNav.contains(event.target)) {
        setMenuOpen(false);
        closeDrops();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        closeDrops();
      }
    });
  }

  // 2. Interactive Feature Showcase Preview Snippet & Filter
  const capBtns = [...document.querySelectorAll('[data-cap-filter]')];
  const featItems = [...document.querySelectorAll('.sh-feat-item')];
  const featButtons = [...document.querySelectorAll('.sh-feat-btn')];
  const capSearch = document.getElementById('sh-cap-search');
  const capResults = document.getElementById('sh-cap-results');
  const featEmpty = document.getElementById('sh-feat-empty');
  const prevCanvas = document.getElementById('sh-preview-canvas');
  const prevDev = document.getElementById('sh-feat-dev');
  const prevCustom = document.getElementById('sh-feat-custom');
  const prevJump = document.getElementById('sh-prev-jump');
  const prevReq = document.getElementById('sh-prev-req');
  const featPanel = document.getElementById('sh-feat-panel');
  let featPanelOpen = true;
  // Desktop home of the preview (right column of .sh-showcase-layout), restored above 980px.
  const featPanelHome = featPanel ? featPanel.parentElement : null;
  const featPanelAfter = featPanel ? featPanel.previousElementSibling : null;
  const featMq = window.matchMedia ? window.matchMedia('(max-width: 980px)') : { matches: false };
  const isFeatAccordion = () => !!featMq.matches;

  // Mobile/tablet accordion: move the single preview panel directly beneath the chosen tab.
  // Desktop: keep the panel in its sticky side column, always visible.
  const placeFeatPanel = (key, open) => {
    if (!isFeatAccordion()) {
      featPanelOpen = true;
      featButtons.forEach((b) => {
        b.removeAttribute('aria-expanded');
        b.removeAttribute('aria-controls');
        b.closest('.sh-feat-item')?.classList.remove('is-open');
      });
      if (!featPanel || !featPanelHome) return;
      if (featPanel.parentElement !== featPanelHome) {
        if (featPanelAfter && featPanelAfter.parentElement === featPanelHome) featPanelAfter.after(featPanel);
        else featPanelHome.appendChild(featPanel);
      }
      featPanel.hidden = false;
      return;
    }
    featPanelOpen = open;
    featButtons.forEach((b) => {
      const isCur = open && b.dataset.featKey === key;
      b.setAttribute('aria-expanded', String(isCur));
      b.setAttribute('aria-controls', 'sh-feat-panel');
      b.closest('.sh-feat-item')?.classList.toggle('is-open', isCur);
    });
    if (!featPanel) return;
    const item = featButtons.find((b) => b.dataset.featKey === key)?.closest('.sh-feat-item');
    if (item && featPanel.parentElement !== item) item.appendChild(featPanel);
    featPanel.hidden = !open;
  };

  const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const floatingBadge = (cls, delay, iconPath, title, sub) => `
    <div class="bs-dev-card ${cls} bs-dev-reveal" style="--delay:${delay}" tabindex="0">
      <span class="bs-dev-card-icon"><svg class="bs-dev-icon" viewBox="0 0 24 24" aria-hidden="true">${iconPath}</svg></span>
      <span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(sub)}</small></span>
    </div>`;

  const packshotSvg = (bg, tone, bgClass = '') => `
    <svg class="${bgClass}" viewBox="0 0 120 90" aria-hidden="true">
      <rect width="120" height="90" rx="6" fill="${bg}"/>
      <circle cx="60" cy="44" r="32" fill="rgba(255,255,255,.42)"/>
      <ellipse cx="60" cy="76" rx="21" ry="3.5" fill="rgba(20,40,30,.16)"/>
      <rect x="44" y="25" width="32" height="50" rx="7" fill="${tone}"/>
      <rect x="52" y="15" width="16" height="12" rx="2.5" fill="#1e3528"/>
      <rect x="49" y="42" width="22" height="19" rx="2" fill="#f5f3e7"/>
      <path d="M53 49h14m-11 5h8" stroke="${tone}" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  const wrapPreviewStage = (domain, bodyHtml, badgesHtml, phoneHtml = '') => `
    <div class="bs-dev-stage">
      <div class="bs-dev-browser bs-dev-reveal">
        <div class="bs-dev-toolbar"><i class="bs-dev-dot"></i><i class="bs-dev-dot"></i><i class="bs-dev-dot"></i><span class="bs-dev-url"><svg class="bs-dev-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg>${escapeHtml(domain)}</span></div>
        <div class="sh-sp-body">${bodyHtml}</div>
      </div>
      ${phoneHtml}
      ${badgesHtml}
      <span class="bs-dev-note">Interactive feature snippet · Test controls above</span>
    </div>`;

  // 07 · Upsell & Cross-Sell demo. One shared cart state drives the PDP routine picker,
  // the AJAX slide cart drawer, the dual-milestone goal meter and the AOV readout.
  const upsellDemo = (() => {
    const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const SHIP_AT = 999;
    const GIFT_AT = 1399;
    const SHIP_FEE = 79;
    const GIFT_VALUE = 199;
    const MAX_QTY = 5;
    const catalog = {
      serum: { name: 'Hydra Sapphire Serum', short: 'Sapphire Serum', size: '30ml', price: 699, mrp: 899, bg: '#dfe8de', tone: '#4a6b59' },
      cleanser: { name: 'Gentle Gel Cleanser', short: 'Gel Cleanser', size: '100ml', price: 299, mrp: 399, bg: '#e1eaf2', tone: '#3f6f93', step: 'Step 1 · Cleanse' },
      gel: { name: 'Ceramide Barrier Gel', short: 'Barrier Gel', size: '50g', price: 349, mrp: 499, bg: '#efe6da', tone: '#9a6b3c', step: 'Step 3 · Moisturise' },
      spf: { name: 'Invisible SPF 50 Sunscreen', short: 'SPF 50 Sunscreen', size: '50ml', price: 449, mrp: 599, bg: '#f3ead1', tone: '#b08a1f', step: 'Step 4 · Protect' }
    };
    const order = ['serum', 'cleanser', 'gel', 'spf'];
    const routine = ['cleanser', 'gel', 'spf'];
    const giftPath = '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"/>';
    let state = null;

    const reset = () => {
      state = { qty: { serum: 1, cleanser: 0, gel: 0, spf: 0 }, picks: new Set(['gel', 'spf']), open: false, fresh: new Set(), giftFresh: false };
    };

    const totals = () => {
      let sub = 0;
      let mrp = 0;
      let units = 0;
      order.forEach((id) => {
        const q = state.qty[id];
        sub += catalog[id].price * q;
        mrp += catalog[id].mrp * q;
        units += q;
      });
      const gift = sub >= GIFT_AT;
      return {
        sub,
        units,
        gift,
        ship: sub >= SHIP_AT ? 0 : SHIP_FEE,
        count: units + (gift ? 1 : 0),
        save: mrp - sub + (gift ? GIFT_VALUE : 0),
        lift: Math.round(((sub - catalog.serum.price) / catalog.serum.price) * 100)
      };
    };

    const pending = () => routine.filter((id) => state.qty[id] === 0 && state.picks.has(id));

    const thumb = (id) => {
      const p = catalog[id];
      return `<span class="sh-up-thumb" style="background:${p.bg}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="14" fill="rgba(255,255,255,.45)"/><rect x="14" y="13" width="12" height="20" rx="3" fill="${p.tone}"/><rect x="16.5" y="8" width="7" height="6" rx="1.2" fill="#1e3528"/><rect x="15.8" y="19.5" width="8.4" height="6.5" rx="1" fill="#f5f3e7"/></svg></span>`;
    };

    const stepsHtml = () => routine.map((id) => {
      const p = catalog[id];
      const inCart = state.qty[id] > 0;
      return `<button type="button" class="sh-up-step" data-up-act="pick" data-up-id="${id}" aria-pressed="${!inCart && state.picks.has(id)}"${inCart ? ' disabled' : ''}>
          <span class="sh-up-check" aria-hidden="true"></span>${thumb(id)}
          <span class="sh-up-copy"><small>${p.step}</small><b>${p.name}</b></span>
          <span class="sh-up-price">${inCart ? '<em>In cart ✓</em>' : `${inr(p.price)}<s>${inr(p.mrp)}</s>`}</span>
        </button>`;
    }).join('');

    const linesHtml = (t) => order.filter((id) => state.qty[id] > 0).map((id) => {
      const p = catalog[id];
      const q = state.qty[id];
      const min = id === 'serum' ? 1 : 0;
      return `<li class="sh-up-line${state.fresh.has(id) ? ' is-new' : ''}">
          ${thumb(id)}
          <span class="sh-up-copy"><b>${p.name}</b><small>${p.size} · ${inr(p.price)} <s>${inr(p.mrp)}</s></small></span>
          <span class="sh-up-line-end">${inr(p.price * q)}
            <span class="sh-up-qty"><button type="button" data-up-act="dec" data-up-id="${id}" aria-label="${q <= 1 && min === 0 ? 'Remove' : 'Decrease'} ${p.name}"${q <= min ? ' disabled' : ''}>−</button><output>${q}</output><button type="button" data-up-act="inc" data-up-id="${id}" aria-label="Increase ${p.name}"${q >= MAX_QTY ? ' disabled' : ''}>+</button></span>
          </span>
        </li>`;
    }).join('') + (t.gift ? `<li class="sh-up-line sh-up-line--gift${state.giftFresh ? ' is-new' : ''}">
          <span class="sh-up-thumb"><svg viewBox="0 0 24 24" aria-hidden="true">${giftPath}</svg></span>
          <span class="sh-up-copy"><b>Travel Lip Balm · Free gift</b><small>Auto-added above ${inr(GIFT_AT)} · <s>${inr(GIFT_VALUE)}</s></small></span>
          <span class="sh-up-line-end"><span class="sh-up-free">FREE</span></span>
        </li>` : '');

    // Recommendations exclude items already in the cart and surface the one that unlocks the next milestone first.
    const recosHtml = (t) => {
      const goal = t.sub < SHIP_AT ? SHIP_AT : (t.sub < GIFT_AT ? GIFT_AT : 0);
      const unlocks = (id) => goal > 0 && t.sub + catalog[id].price >= goal;
      const recs = routine.filter((id) => state.qty[id] === 0)
        .sort((a, b) => (unlocks(b) - unlocks(a)) || (catalog[a].price - catalog[b].price))
        .slice(0, 2);
      if (!recs.length) return '';
      return `<div class="sh-up-recos-title">Pairs well with your serum</div>
        <div class="sh-up-reco-row">${recs.map((id) => {
          const p = catalog[id];
          const hint = unlocks(id) ? (goal === SHIP_AT ? 'Unlocks free shipping' : 'Unlocks free gift') : `${inr(p.price)} <s>${inr(p.mrp)}</s>`;
          return `<div class="sh-up-reco">${thumb(id)}<span class="sh-up-copy"><b>${p.short}</b><small>${hint}</small></span><button type="button" data-up-act="add" data-up-id="${id}" aria-label="Add ${p.name} for ${inr(p.price)}">+ Add · ${inr(p.price)}</button></div>`;
        }).join('')}</div>`;
    };

    const restartAnim = (el, cls) => {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    };

    const sync = (root) => {
      const t = totals();
      const q = (sel) => root.querySelector(sel);
      const set = (sel, value, html = false) => {
        const el = q(sel);
        if (el) el[html ? 'innerHTML' : 'textContent'] = value;
      };
      const drawer = q('[data-up-drawer]');
      q('[data-up-scene]')?.classList.toggle('is-open', state.open);
      if (drawer) drawer.inert = !state.open;
      q('.sh-up-cartbtn')?.setAttribute('aria-expanded', String(state.open));

      set('[data-up-steps]', stepsHtml(), true);
      const routineBtn = q('[data-up-routine]');
      if (routineBtn) {
        const ids = pending();
        const allIn = routine.every((id) => state.qty[id] > 0);
        routineBtn.disabled = ids.length === 0;
        routineBtn.textContent = ids.length
          ? `Add routine (${ids.length}) · ${inr(ids.reduce((sum, id) => sum + catalog[id].price, 0))}`
          : (allIn ? '✓ Full routine in cart' : 'Select steps to add');
      }
      const bundle = q('[data-up-bundle]');
      if (bundle) {
        const ids = pending();
        const saved = ids.reduce((sum, id) => sum + catalog[id].mrp - catalog[id].price, 0);
        bundle.textContent = ids.length
          ? `Saves ${inr(saved)} vs MRP · 2,100+ shoppers bought this routine together`
          : 'Tick any step above to build a one-click routine bundle';
      }
      const nudge = q('[data-up-nudge]');
      if (nudge) {
        nudge.textContent = t.sub < SHIP_AT
          ? `Cart ${inr(t.sub)} · add ${inr(SHIP_AT - t.sub)} for free shipping`
          : (t.sub < GIFT_AT ? `Free shipping ✓ · ${inr(GIFT_AT - t.sub)} to unlock a free gift` : 'Free shipping + free gift unlocked ✓');
        nudge.classList.toggle('is-done', t.gift);
      }

      set('[data-up-goal]', t.sub < SHIP_AT
        ? `Add <b>${inr(SHIP_AT - t.sub)}</b> more for FREE shipping`
        : (t.sub < GIFT_AT ? `Free shipping unlocked · <b>${inr(GIFT_AT - t.sub)}</b> away from a free Lip Balm` : '✓ Free shipping + free Lip Balm unlocked'), true);
      const meter = q('[data-up-meter]');
      if (meter) meter.style.width = `${Math.min(t.sub / GIFT_AT, 1) * 100}%`;
      q('[data-up-mark="ship"]')?.classList.toggle('is-hit', t.sub >= SHIP_AT);
      q('[data-up-mark="gift"]')?.classList.toggle('is-hit', t.gift);

      set('[data-up-lines]', linesHtml(t), true);
      set('[data-up-recos]', recosHtml(t), true);
      set('[data-up-count]', String(t.count));
      set('[data-up-dcount]', `(${t.count})`);
      set('[data-up-sub]', inr(t.sub));
      set('[data-up-save]', `You save ${inr(t.save)} · ${t.ship ? `Shipping ${inr(SHIP_FEE)}` : 'Free shipping'}`);
      set('[data-up-aov]', t.lift > 0 ? `AOV ${inr(t.sub)} · +${t.lift}%` : `AOV ${inr(t.sub)}`);

      state.fresh = new Set();
      state.giftFresh = false;
      return t;
    };

    const handle = (target, root) => {
      const act = target.dataset.upAct;
      const id = target.dataset.upId;
      const p = catalog[id];
      const before = totals();
      let status = '';
      let focusSel = '';

      if (act === 'open' || act === 'close') {
        state.open = act === 'open';
        status = state.open ? 'Slide cart opened over the PDP · no page reload' : 'Drawer closed · shopper stays on the product page';
        focusSel = state.open ? '.sh-up-x' : '.sh-up-cartbtn';
      } else if (act === 'pick' && p) {
        if (state.picks.has(id)) state.picks.delete(id); else state.picks.add(id);
        status = `${p.short} ${state.picks.has(id) ? 'added to' : 'removed from'} the routine bundle`;
        focusSel = `[data-up-act="pick"][data-up-id="${id}"]`;
      } else if (act === 'routine') {
        const ids = pending();
        if (!ids.length) return;
        ids.forEach((rid) => { state.qty[rid] = 1; state.fresh.add(rid); });
        state.open = true;
        status = `One click → ${ids.length} routine item${ids.length > 1 ? 's' : ''} added via /cart/add.js · drawer opened`;
        focusSel = '.sh-up-x';
      } else if (act === 'add' && p) {
        state.qty[id] = 1;
        state.fresh.add(id);
        status = `${p.short} added from drawer recommendation · +${inr(p.price)}`;
        focusSel = `[data-up-act="inc"][data-up-id="${id}"]`;
      } else if ((act === 'inc' || act === 'dec') && p) {
        const min = id === 'serum' ? 1 : 0;
        state.qty[id] = Math.max(min, Math.min(MAX_QTY, state.qty[id] + (act === 'inc' ? 1 : -1)));
        status = state.qty[id] ? `/cart/change.js → ${p.short} × ${state.qty[id]}` : `${p.short} removed from cart`;
        focusSel = state.qty[id] ? `[data-up-act="${act}"][data-up-id="${id}"]` : '.sh-up-x';
      } else if (act === 'checkout') {
        status = `Checkout handoff · ${inr(before.sub + before.ship)} total · ${before.count} item${before.count > 1 ? 's' : ''}${before.gift ? ' incl. free gift' : ''}`;
      } else {
        return;
      }

      const after = totals();
      if (!before.gift && after.gift) {
        state.giftFresh = true;
        status += ' · free Lip Balm auto-added';
      } else if (before.gift && !after.gift) {
        status += ` · gift removed (below ${inr(GIFT_AT)})`;
      } else if (before.ship && !after.ship) {
        status += ' · free shipping unlocked';
      }

      sync(root);
      const statusEl = root.querySelector('[data-up-status]');
      if (statusEl) statusEl.textContent = status;
      if (after.units !== before.units && !reduceMotion) {
        restartAnim(root.querySelector('.sh-up-cartbtn'), 'is-bump');
        restartAnim(root.querySelector('[data-up-aov]'), 'is-flash');
      }
      if (focusSel) {
        const next = root.querySelector(focusSel);
        const fallback = root.querySelector(state.open ? '.sh-up-x' : '.sh-up-cartbtn');
        (next && !next.disabled ? next : fallback)?.focus({ preventScroll: true });
      }
    };

    const render = () => {
      reset();
      const s = catalog.serum;
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-up">
          <div class="sh-up-scene" data-up-scene>
            <div class="sh-up-pdp">
              <div class="sh-up-pdp-media">${packshotSvg(s.bg, s.tone)}<span class="sh-sp-pdp-badge">BESTSELLER</span></div>
              <div class="sh-up-pdp-info">
                <div class="sh-up-pdp-head">
                  <span><small>Blueslag Skin Lab</small><strong>${s.name}</strong></span>
                  <button type="button" class="sh-up-cartbtn" data-up-act="open" aria-label="Open cart drawer" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l1.5 14h-15L6 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><output data-up-count>1</output></button>
                </div>
                <div class="sh-sp-pdp-price"><strong>${inr(s.price)}</strong><s>${inr(s.mrp)}</s><span class="sh-sp-pdp-save">SAVE 22%</span></div>
                <div class="sh-sp-pdp-rating sh-up-extra">★★★★★ <span>4.9 · 1,420 verified reviews</span></div>
                <span class="sh-up-label">Complete your AM routine</span>
                <div class="sh-up-steps" data-up-steps></div>
                <div class="sh-up-bundle sh-up-extra" data-up-bundle></div>
                <button type="button" class="sh-up-add" data-up-act="routine" data-up-routine>Add routine</button>
                <div class="sh-up-nudge" data-up-nudge></div>
                <div class="sh-sp-pdp-proof sh-up-extra"><span>✓ COD available</span><span>✓ 7-day returns</span><span>✓ Secure pay</span></div>
              </div>
            </div>
            <button type="button" class="sh-up-scrim" data-up-act="close" tabindex="-1" aria-label="Close cart drawer"></button>
            <aside class="sh-up-drawer" data-up-drawer aria-label="Slide cart drawer" inert>
              <div class="sh-up-dhead"><strong>Your cart <span data-up-dcount>(1)</span></strong><button type="button" class="sh-up-x" data-up-act="close" aria-label="Close cart drawer">×</button></div>
              <div class="sh-up-goal">
                <div class="sh-up-goal-msg" data-up-goal aria-live="polite"></div>
                <div class="sh-up-meter">
                  <span data-up-meter style="width:0%"></span>
                  <i class="sh-up-mark" data-up-mark="ship" style="left:${(SHIP_AT / GIFT_AT) * 100}%" title="Free shipping at ${inr(SHIP_AT)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg></i>
                  <i class="sh-up-mark" data-up-mark="gift" style="left:100%" title="Free gift at ${inr(GIFT_AT)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14"/></svg></i>
                </div>
              </div>
              <div class="sh-up-dscroll"><ul class="sh-up-lines" data-up-lines></ul><div class="sh-up-recos" data-up-recos></div></div>
              <div class="sh-up-dfoot">
                <div class="sh-up-totals"><span>Subtotal <b data-up-sub>${inr(s.price)}</b></span><small data-up-save></small></div>
                <button type="button" class="sh-up-checkout" data-up-act="checkout">Checkout →</button>
              </div>
            </aside>
          </div>
          <div class="sh-sp-bar"><span data-up-status>Pick routine steps or open the cart · everything syncs without a reload</span><span class="sh-up-aov" data-up-aov>AOV ${inr(s.price)}</span></div>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>', 'Zero Reload AJAX', 'Shopify Cart API native'));
    };

    return { render, handle, mount: (root) => { if (state) sync(root); } };
  })();

  // 10 · Offers & Tiered Deals demo. A swipeable offer slider (quantity breaks, BOGO, auto gift);
  // the selected card drives the rule line, savings summary, add-to-cart button and bag count.
  const offersDemo = (() => {
    const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const UNIT_MRP = 899;
    const GIFT_VALUE = 199;
    const offers = [
      { title: 'Buy 1', sub: 'Single bottle', units: 1, paid: 699, rule: 'Standard price · add a 2nd bottle to unlock 15% off' },
      { title: 'Buy 2', sub: 'Quantity break', units: 2, paid: 1189, ribbon: 'Save 15%', rule: 'Quantity break: 15% off automatically on 2+ bottles' },
      { title: 'Buy 3 + Gift', sub: 'Tier 3 · 30% off', units: 3, paid: 1468, gift: true, ribbon: 'Most popular', tone: 'is-hot', rule: 'Tier 3: 30% off 3+ bottles · Travel Lip Balm (₹199) auto-added free' },
      { title: 'Buy 2 Get 1', sub: 'BOGO · 3rd bottle free', units: 3, paid: 1398, free: 1, ribbon: 'Best value', tone: 'is-value', rule: 'BOGO: buy 2, the cheapest 3rd bottle is free at checkout' }
    ].map((o) => {
      const mrp = o.units * UNIT_MRP;
      return { ...o, mrp, per: Math.round(o.paid / o.units), pct: Math.round((1 - o.paid / mrp) * 100), save: mrp - o.paid + (o.gift ? GIFT_VALUE : 0) };
    });
    const maxPct = Math.max(...offers.map((o) => o.pct));
    const giftSvg = '<svg class="sh-of-gift" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"/></svg>';
    const bottle = (free) => `<svg viewBox="0 0 20 32" aria-hidden="true"><rect x="6.5" y="1" width="7" height="6" rx="1.3" fill="#1e3528"/><rect x="2.5" y="6" width="15" height="25" rx="4" fill="${free ? '#95bf47' : '#4a6b59'}"/><rect x="5" y="14" width="10" height="8" rx="1.2" fill="#f5f3e7"/></svg>`;
    let state = { idx: 2, bag: 0 };

    const packLabel = (o) => `${o.units} bottle${o.units > 1 ? 's' : ''}${o.free ? ` (${o.free} free)` : ''}${o.gift ? ' + free Lip Balm' : ''}`;

    const cardHtml = (o, i) => `
      <button type="button" class="sh-of-card" data-of-act="pick" data-of-idx="${i}" aria-pressed="${i === state.idx}" aria-label="${o.title}: ${packLabel(o)} for ${inr(o.paid)}, ${inr(o.per)} per bottle, save ${o.pct}%">
        ${o.ribbon ? `<span class="sh-of-ribbon ${o.tone || ''}">${o.ribbon}</span>` : ''}
        <span class="sh-of-radio" aria-hidden="true"></span>
        <span class="sh-of-packs">${Array.from({ length: o.units }, (_, k) => bottle(o.free && k >= o.units - o.free)).join('')}${o.gift ? giftSvg : ''}</span>
        <span class="sh-of-title">${o.title}</span>
        <span class="sh-of-sub">${o.sub}</span>
        <span class="sh-of-price"><b>${inr(o.paid)}</b><s>${inr(o.mrp)}</s></span>
        <span class="sh-of-unit">${inr(o.per)} / bottle</span>
        <span class="sh-of-meter" aria-hidden="true"><i style="width:${Math.max(8, (o.pct / maxPct) * 100)}%"></i></span>
        <span class="sh-of-tags"><span class="sh-of-save">Save ${o.pct}%</span>${o.gift ? '<span class="sh-of-free">+ Free gift</span>' : ''}${o.free ? '<span class="sh-of-free">1 Free</span>' : ''}</span>
      </button>`;

    const scrollToCard = (root, smooth) => {
      const track = root.querySelector('[data-of-track]');
      const card = track?.children[state.idx];
      if (!track || !card) return;
      const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
      track.scrollTo({ left: Math.max(0, left), behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    };

    const sync = (root, smooth = true) => {
      const o = offers[state.idx];
      const q = (sel) => root.querySelector(sel);
      root.querySelectorAll('[data-of-idx]').forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.dataset.ofIdx) === state.idx)));
      const prev = q('[data-of-act="prev"]');
      const next = q('[data-of-act="next"]');
      if (prev) prev.disabled = state.idx === 0;
      if (next) next.disabled = state.idx === offers.length - 1;
      const set = (sel, v) => { const el = q(sel); if (el) el.textContent = v; };
      set('[data-of-rule]', o.rule);
      set('[data-of-sum-title]', `${packLabel(o)} · ${inr(o.paid)}`);
      set('[data-of-sum-sub]', `${inr(o.per)}/bottle · You save ${inr(o.save)}${o.gift ? ' incl. ₹199 gift' : ''} · no coupon needed`);
      set('[data-of-step]', `Offer ${state.idx + 1} of ${offers.length}`);
      set('[data-of-bag]', `Bag · ${state.bag}`);
      const atc = q('[data-of-act="atc"]');
      if (atc) {
        atc.classList.remove('is-added');
        atc.textContent = `Add to cart · ${inr(o.paid)}`;
      }
      scrollToCard(root, smooth);
    };

    const select = (root, idx, statusText) => {
      state.idx = Math.max(0, Math.min(offers.length - 1, idx));
      sync(root);
      const o = offers[state.idx];
      const st = root.querySelector('[data-of-status]');
      if (st) st.textContent = statusText || `${o.title} selected · ${o.pct}% off · ${inr(o.per)} per bottle`;
    };

    const handle = (target, root) => {
      const act = target.dataset.ofAct;
      if (act === 'pick') {
        select(root, Number(target.dataset.ofIdx));
      } else if (act === 'prev' || act === 'next') {
        select(root, state.idx + (act === 'next' ? 1 : -1));
        if (target.disabled) root.querySelector(`[data-of-act="${act === 'next' ? 'prev' : 'next'}"]`)?.focus({ preventScroll: true });
      } else if (act === 'atc') {
        const o = offers[state.idx];
        state.bag += o.units + (o.gift ? 1 : 0);
        root.querySelector('[data-of-bag]').textContent = `Bag · ${state.bag}`;
        target.classList.add('is-added');
        target.textContent = '✓ Added to cart';
        const st = root.querySelector('[data-of-status]');
        if (st) st.textContent = `Added ${packLabel(o)} · discount applied by Shopify Functions, no code`;
      }
    };

    const mount = (root) => {
      sync(root, false);
      const timer = root.querySelector('[data-of-timer]');
      if (timer) {
        const endsAt = Date.now() + ((5 * 60 + 42) * 60 + 19) * 1000;
        const pad = (n) => String(n).padStart(2, '0');
        const tick = () => {
          if (!timer.isConnected) { clearInterval(tickId); return; }
          const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
          timer.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
        };
        const tickId = setInterval(tick, 1000);
        tick();
      }
      const track = root.querySelector('[data-of-track]');
      if (!track) return;
      let drag = null;
      track.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId };
      });
      track.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 5) {
          drag.moved = true;
          track.classList.add('is-dragging');
          track.setPointerCapture?.(drag.id);
        }
        if (drag.moved) track.scrollLeft = drag.left - dx;
      });
      const endDrag = () => {
        if (!drag) return;
        drag = null;
        track.classList.remove('is-dragging');
      };
      track.addEventListener('pointerup', endDrag);
      track.addEventListener('pointercancel', endDrag);
      track.addEventListener('lostpointercapture', endDrag);
      track.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        select(root, state.idx + (e.key === 'ArrowRight' ? 1 : -1));
        track.children[state.idx]?.focus({ preventScroll: true });
      });
    };

    const render = () => {
      state = { idx: 2, bag: 0 };
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-of">
          <div class="sh-of-head">
            <span class="sh-of-thumb">${packshotSvg('#dfe8de', '#4a6b59')}</span>
            <span class="sh-of-head-copy"><b>Hydra Sapphire Serum · 30ml</b><small>★★★★★ <span>4.9 · 1,420 reviews</span></small></span>
            <span class="sh-sp-pill" data-of-bag>Bag · 0</span>
          </div>
          <div class="sh-of-label">
            <span>Choose your pack <em>· offers auto-apply</em></span>
            <span class="sh-of-nav"><button type="button" data-of-act="prev" aria-label="Previous offer">‹</button><button type="button" data-of-act="next" aria-label="Next offer">›</button></span>
          </div>
          <div class="sh-of-track" data-of-track role="group" aria-label="Offer slider: swipe, drag or use arrow keys">
            ${offers.map(cardHtml).join('')}
          </div>
          <div class="sh-of-dots" role="group" aria-label="Choose offer">
            ${offers.map((o, i) => `<button type="button" data-of-act="pick" data-of-idx="${i}" aria-pressed="${i === state.idx}" aria-label="Offer ${i + 1}: ${o.title}"></button>`).join('')}
          </div>
          <div class="sh-of-rule" data-of-rule></div>
          <div class="sh-of-timer"><span>Festive offer ends in <b data-of-timer>05:42:19</b></span><span>Prices lock at checkout</span></div>
          <div class="sh-of-summary">
            <span class="sh-of-sum-copy"><b data-of-sum-title></b><small data-of-sum-sub></small></span>
            <button type="button" class="sh-of-atc" data-of-act="atc">Add to cart</button>
          </div>
          <div class="sh-sp-bar"><span data-of-status>Swipe, drag or tap an offer · price per bottle updates live</span><span class="sh-of-step" data-of-step></span></div>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7"/>', 'Shopify Functions', 'Discounts with no code'));
    };

    return { render, handle, mount };
  })();

  // 12 · Optimized Product Content demo. One Liquid template renders key benefits, ingredients,
  // usage, spec accordions and FAQ from product metafields; the inspector reveals each binding.
  const contentDemo = (() => {
    const icons = {
      drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
      leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16Z"/><path d="M4 20l7-7"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'
    };
    const products = {
      serum: {
        label: 'Sapphire Serum', name: 'Hydra Sapphire Serum', color: '#4a6b59',
        benefits: [['drop', '72h hydration', 'Clinically tested'], ['shield', 'Barrier repair', 'Ceramide NP complex'], ['leaf', 'Fragrance-free', 'Dermat approved']],
        ingredients: [['Niacinamide', 'Evens tone', 5], ['Hyaluronic acid', 'Deep hydration', 2], ['Ceramide NP', 'Barrier support', 1], ['Panthenol', 'Soothes redness', 0.5]],
        how: ['Cleanse and pat skin slightly damp.', 'Press 3–4 drops into face and neck.', 'Follow with moisturiser, plus SPF 50 in the morning.'],
        tip: 'Tip: pairs with retinol at night — apply serum first, wait 1 minute.',
        specs: [['Size & texture', '30ml · featherlight water-gel that absorbs in about 8 seconds.'], ['Skin type', 'All skin types, including sensitive · non-comedogenic.'], ['Storage & shelf life', 'Store below 30°C · use within 6 months of opening (PAO 6M).'], ['Certifications', 'Cruelty-free · vegan · dermatologically tested.']],
        faq: [['Can I use it with retinol or AHAs?', 'Yes. Apply the serum first, wait a minute, then layer retinol or acids at night.'], ['Will it suit oily, acne-prone skin?', 'Yes. The water-gel base is oil-free and non-comedogenic, so it will not clog pores.'], ['When will I see results?', 'Most shoppers notice plumper, smoother skin within 7 days and a more even tone by week 4.']]
      },
      gel: {
        label: 'Barrier Gel', name: 'Ceramide Barrier Gel', color: '#9a6b3c',
        benefits: [['shield', 'Locks moisture', '5 ceramide blend'], ['clock', '24h comfort', 'No tight feeling'], ['spark', 'Calms redness', 'Centella + oat']],
        ingredients: [['Ceramide complex', 'Rebuilds barrier', 3], ['Squalane', 'Lightweight seal', 4], ['Centella asiatica', 'Calms redness', 1], ['Colloidal oat', 'Relieves itch', 1]],
        how: ['Apply after serum on clean skin.', 'Warm a pea-sized amount between fingertips.', 'Press gently into face, morning and night.'],
        tip: 'Tip: use a thicker layer as an overnight mask on very dry days.',
        specs: [['Size & texture', '50g · cushiony gel-cream with a soft matte finish.'], ['Skin type', 'Dry, sensitised and combination skin.'], ['Storage & shelf life', 'Store below 30°C · use within 12 months of opening (PAO 12M).'], ['Certifications', 'Cruelty-free · fragrance-free · eczema-friendly tested.']],
        faq: [['Is it heavy under makeup?', 'No. It sets to a soft matte finish in about a minute, so makeup sits smoothly on top.'], ['Can I use it around the eyes?', 'Yes. It is ophthalmologist-tested and fragrance-free.'], ['How long does one jar last?', 'Used twice daily, a 50g jar lasts around 8–10 weeks.']]
      }
    };
    const tabs = [
      { id: 'ingredients', label: 'Ingredients', mf: 'custom.ingredients', type: 'list.metaobject_reference' },
      { id: 'how', label: 'How to use', mf: 'custom.how_to_use', type: 'rich_text_field' },
      { id: 'specs', label: 'Specs', mf: 'custom.specs', type: 'json' },
      { id: 'faq', label: 'FAQ', mf: 'custom.faq', type: 'list.metaobject_reference' }
    ];
    let state = { sku: 'serum', tab: 'ingredients', inspect: false };

    const mfTag = (key, type) => `<code class="sh-pc-mf" aria-hidden="true">${key}<i>· ${type}</i></code>`;

    const benefitsHtml = (p) => `${mfTag('custom.key_benefits', 'list.metaobject_reference')}
      <div class="sh-pc-benefits">${p.benefits.map(([ico, t, s]) => `
        <div class="sh-pc-benefit"><span class="sh-pc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[ico]}</svg></span><span><b>${t}</b><small>${s}</small></span></div>`).join('')}
      </div>`;

    const accHtml = (items, kind) => items.map(([q, a], i) => `
      <div class="sh-pc-acc">
        <button type="button" class="sh-pc-acc-btn" data-pc-act="acc" data-pc-kind="${kind}" aria-expanded="${i === 0}" aria-controls="sh-pc-${kind}-${i}"><span>${q}</span><span class="sh-pc-acc-mark" aria-hidden="true"></span></button>
        <div class="sh-pc-acc-body" id="sh-pc-${kind}-${i}" role="region"${i === 0 ? '' : ' inert'}><div><p>${a}</p></div></div>
      </div>`).join('');

    const panelHtml = (p) => {
      const tab = tabs.find((t) => t.id === state.tab);
      let body = '';
      if (tab.id === 'ingredients') {
        const max = Math.max(...p.ingredients.map((i) => i[2]));
        body = `<ul class="sh-pc-ings">${p.ingredients.map(([n, role, pct]) => `
          <li class="sh-pc-ing"><b>${n}<small>${role}</small></b><strong>${pct}%</strong><span aria-hidden="true"><i style="width:${(pct / max) * 100}%"></i></span></li>`).join('')}</ul>`;
      } else if (tab.id === 'how') {
        body = `<ol class="sh-pc-steps">${p.how.map((s, i) => `<li><span class="sh-pc-num" aria-hidden="true">${i + 1}</span><span>${s}</span></li>`).join('')}</ol><div class="sh-pc-tip">${p.tip}</div>`;
      } else {
        body = accHtml(p[tab.id], tab.id);
      }
      return `${mfTag(tab.mf, tab.type)}<div class="sh-pc-panel is-swap" role="tabpanel" id="sh-pc-panel" aria-label="${tab.label}" tabindex="0">${body}</div>`;
    };

    const adminHtml = (p) => {
      const rows = [
        ['custom.key_benefits', `${p.benefits.length} metaobjects`, 'benefits'],
        ...tabs.map((t) => [t.mf, t.id === 'how' ? `Rich text · ${p.how.length} steps` : t.id === 'specs' ? `JSON · ${p.specs.length} keys` : `${p[t.id].length} metaobjects`, t.id])
      ];
      return `<div class="sh-pc-admin-head"><span>Shopify Admin › ${p.name} › Metafields</span><span>✓ ${rows.length} definitions linked</span></div>
        <div class="sh-pc-admin-grid">${rows.map(([key, val, id]) => `<span class="sh-pc-admin-row${id === state.tab ? ' is-active' : ''}"><code>${key}</code><em>${val}</em></span>`).join('')}</div>`;
    };

    const setStatus = (root, text) => {
      const admin = root.querySelector('[data-pc-admin]');
      if (admin) admin.innerHTML = adminHtml(products[state.sku]);
      const st = root.querySelector('[data-pc-status]');
      if (st) st.textContent = text;
      const seo = root.querySelector('[data-pc-seo]');
      if (seo) seo.textContent = state.tab === 'faq' ? 'FAQPage schema ✓' : 'Product schema ✓';
    };

    const handle = (target, root) => {
      const act = target.dataset.pcAct;
      const p = products[state.sku];
      if (act === 'sku') {
        if (state.sku === target.dataset.pcSku) return;
        state.sku = target.dataset.pcSku;
        const np = products[state.sku];
        root.querySelectorAll('[data-pc-sku]').forEach((b) => b.setAttribute('aria-pressed', String(b === target)));
        const ben = root.querySelector('[data-pc-benefits]');
        if (ben) { ben.innerHTML = benefitsHtml(np); ben.querySelector('.sh-pc-benefits').classList.add('is-swap'); }
        const wrap = root.querySelector('[data-pc-panel-wrap]');
        if (wrap) wrap.innerHTML = panelHtml(np);
        setStatus(root, `Switched to ${np.name} · same template, 5 metafields re-rendered`);
      } else if (act === 'tab') {
        state.tab = target.dataset.pcTab;
        root.querySelectorAll('[data-pc-tab]').forEach((b) => {
          const on = b === target;
          b.setAttribute('aria-selected', String(on));
          b.tabIndex = on ? 0 : -1;
        });
        const wrap = root.querySelector('[data-pc-panel-wrap]');
        if (wrap) wrap.innerHTML = panelHtml(p);
        const tab = tabs.find((t) => t.id === state.tab);
        const count = Array.isArray(p[tab.id]) ? p[tab.id].length : 1;
        setStatus(root, `Rendering product.metafields.${tab.mf} · ${count} ${tab.id === 'how' ? 'steps' : 'entries'}`);
      } else if (act === 'inspect') {
        state.inspect = !state.inspect;
        target.setAttribute('aria-pressed', String(state.inspect));
        root.querySelector('.sh-pc')?.classList.toggle('is-inspect', state.inspect);
        setStatus(root, state.inspect ? 'Inspector on · every block maps to a metafield definition in Admin' : 'Inspector off · shopper view');
      } else if (act === 'acc') {
        const open = target.getAttribute('aria-expanded') !== 'true';
        root.querySelectorAll(`[data-pc-act="acc"][data-pc-kind="${target.dataset.pcKind}"]`).forEach((b) => {
          const on = b === target && open;
          b.setAttribute('aria-expanded', String(on));
          const body = b.nextElementSibling;
          if (body) body.inert = !on;
        });
        setStatus(root, `${open ? 'Opened' : 'Closed'} “${target.textContent.trim()}”${target.dataset.pcKind === 'faq' ? ' · FAQPage JSON-LD stays in sync' : ' · from custom.specs JSON'}`);
      }
    };

    const mount = (root) => {
      const list = root.querySelector('[role="tablist"]');
      if (!list) return;
      list.addEventListener('keydown', (e) => {
        const btns = [...list.querySelectorAll('[data-pc-tab]')];
        const idx = btns.findIndex((b) => b.getAttribute('aria-selected') === 'true');
        let next = -1;
        if (e.key === 'ArrowRight') next = (idx + 1) % btns.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + btns.length) % btns.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = btns.length - 1;
        if (next < 0) return;
        e.preventDefault();
        btns[next].click();
        btns[next].focus({ preventScroll: true });
      });
    };

    const render = () => {
      state = { sku: 'serum', tab: 'ingredients', inspect: false };
      const p = products[state.sku];
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-pc">
          <div class="sh-pc-head">
            <div class="sh-pc-skus" role="group" aria-label="Preview product">
              ${Object.entries(products).map(([id, pr]) => `<button type="button" class="sh-pc-sku" data-pc-act="sku" data-pc-sku="${id}" aria-pressed="${id === state.sku}"><i style="background:${pr.color}"></i>${pr.label}</button>`).join('')}
            </div>
            <button type="button" class="sh-pc-inspect" data-pc-act="inspect" aria-pressed="false" aria-label="Show metafield bindings">{ } <span class="sh-pc-inspect-txt">Metafields</span><span class="sh-pc-switch" aria-hidden="true"></span></button>
          </div>
          <div class="sh-pc-block" data-pc-benefits>${benefitsHtml(p)}</div>
          <div class="sh-pc-tabs" role="tablist" aria-label="Product details">
            ${tabs.map((t) => `<button type="button" class="sh-pc-tab" role="tab" data-pc-act="tab" data-pc-tab="${t.id}" aria-selected="${t.id === state.tab}" aria-controls="sh-pc-panel" tabindex="${t.id === state.tab ? 0 : -1}">${t.label}</button>`).join('')}
          </div>
          <div class="sh-pc-block sh-pc-panel-wrap" data-pc-panel-wrap>${panelHtml(p)}</div>
          <div class="sh-pc-admin" data-pc-admin aria-label="Metafield source in Shopify Admin">${adminHtml(p)}</div>
          <div class="sh-sp-bar"><span data-pc-status>Every block renders from product metafields · edit once in Admin, updates everywhere</span><span class="sh-pc-seo" data-pc-seo>Product schema ✓</span></div>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M4 6h16M4 12h16M4 18h10"/>', 'Dynamic Metafields', 'Unique content per SKU'));
    };

    return { render, handle, mount };
  })();

  // 05 · USPs & Icon Systems demo. One set of inline SVG symbols powers the announcement marquee
  // and the under-ATC trust row; style and brand colour switch by CSS alone (currentColor).
  const uspDemo = (() => {
    const icons = {
      clean: '<path class="du" d="M7.5 15h9l2.3 4.2a1.3 1.3 0 0 1-1.1 1.8H6.3a1.3 1.3 0 0 1-1.1-1.8Z"/><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 15h9"/>',
      truck: '<path class="du" d="M1 6h13v10H1z"/><path d="M1 6h13v10H1zM14 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
      wallet: '<path class="du" d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0V6a2 2 0 0 1 2-2h11M16 13.5h2"/>',
      returns: '<circle class="du" cx="12" cy="12" r="6.5"/><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
      shield: '<path class="du" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'
    };
    const usps = [
      { icon: 'clean', label: 'Clean actives', sub: 'Lab tested', bar: 'Clean, lab-certified actives', title: 'Clean, lab-certified actives', desc: 'Free from parabens, sulfates and added fragrance. Every batch is third-party tested before it ships.', proof: '✓ Batch test reports linked on every PDP' },
      { icon: 'truck', label: '2-day express', sub: 'Ships in 24h', bar: 'Order by 2 PM · ships today', title: '2-day express delivery', desc: 'Live pincode ETA right under the buy button, with priority air shipping to 19,000+ pincodes.', proof: '✓ Order before 2 PM for same-day dispatch' },
      { icon: 'wallet', label: 'COD + UPI', sub: 'OTP verified', bar: 'COD & 1-tap UPI available', title: 'COD + 1-tap UPI', desc: 'Pay on delivery with OTP verification, or check out instantly with any UPI app or wallet.', proof: '✓ OTP-verified COD keeps RTO low' },
      { icon: 'returns', label: '7-day returns', sub: 'Free pickup', bar: 'Easy 7-day returns', title: 'Easy 7-day returns', desc: 'Not right for your skin? Request a pickup within 7 days and get a full refund to source.', proof: '✓ Pickup booked from the order page' }
    ];
    const marquee = [...usps, { icon: 'shield', bar: 'Dermatologist tested · 4.9★ from 1,420 reviews' }];
    const accents = [['#025b95', 'Ocean'], ['#3f8a2a', 'Leaf'], ['#ce461b', 'Terracotta']];
    const styles = [['line', 'Line'], ['duotone', 'Duotone'], ['solid', 'Solid']];
    let state = { idx: 1, style: 'line', accent: 0 };

    const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
    const detailHtml = (u) => `<b>${u.title}</b><p>${u.desc}</p><small>${u.proof}</small>`;
    const setStatus = (root, text) => {
      const st = root.querySelector('[data-us-status]');
      if (st) st.textContent = text;
    };

    const handle = (target, root) => {
      const act = target.dataset.usAct;
      const box = root.querySelector('.sh-us');
      if (!box) return;
      if (act === 'usp') {
        state.idx = Number(target.dataset.usIdx);
        const u = usps[state.idx];
        root.querySelectorAll('[data-us-act="usp"]').forEach((b) => b.setAttribute('aria-pressed', String(b === target)));
        const detail = root.querySelector('[data-us-detail]');
        if (detail) {
          detail.innerHTML = detailHtml(u);
          detail.style.setProperty('--us-caret', `${(state.idx + 0.5) * 25}%`);
          detail.classList.remove('is-swap');
          void detail.offsetWidth;
          detail.classList.add('is-swap');
        }
        setStatus(root, `“${u.title}” expanded · copy edited as a section block in the theme editor`);
      } else if (act === 'style') {
        state.style = target.dataset.usStyle;
        box.dataset.style = state.style;
        root.querySelectorAll('[data-us-act="style"]').forEach((b) => b.setAttribute('aria-pressed', String(b === target)));
        setStatus(root, `Icon style → ${target.textContent} · same SVG symbols, restyled by CSS only`);
      } else if (act === 'accent') {
        state.accent = Number(target.dataset.usAccent);
        const [color, name] = accents[state.accent];
        box.style.setProperty('--us-accent', color);
        root.querySelectorAll('[data-us-act="accent"]').forEach((b) => b.setAttribute('aria-pressed', String(b === target)));
        setStatus(root, `Brand colour → ${name} · icons inherit currentColor, nothing re-exported`);
      } else if (act === 'atc') {
        target.textContent = '✓ Added';
        setStatus(root, 'Added to cart · the trust row sits right under the button, where hesitation peaks');
      }
    };

    const render = () => {
      state = { idx: 1, style: 'line', accent: 0 };
      const loop = marquee.map((u) => `<span class="sh-us-marquee-item">${svg(u.icon)}${u.bar}</span>`).join('');
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-us" data-style="line">
          <div class="sh-us-controls">
            <div class="sh-us-seg" role="group" aria-label="Icon style">
              ${styles.map(([id, label]) => `<button type="button" data-us-act="style" data-us-style="${id}" aria-pressed="${id === state.style}">${label}</button>`).join('')}
            </div>
            <div class="sh-us-swatches" role="group" aria-label="Brand colour">
              <span class="sh-us-swatch-label">Brand</span>
              ${accents.map(([c, name], i) => `<button type="button" class="sh-us-swatch" style="--c:${c}" data-us-act="accent" data-us-accent="${i}" aria-pressed="${i === state.accent}" aria-label="${name} brand colour"></button>`).join('')}
            </div>
          </div>
          <div class="sh-us-marquee" aria-label="Announcement bar">
            <div class="sh-us-marquee-track">${loop}<span aria-hidden="true" style="display:contents">${loop}</span></div>
          </div>
          <div class="sh-us-buy">
            <span class="sh-us-thumb">${packshotSvg('#dfe8de', '#4a6b59')}</span>
            <span class="sh-us-buy-copy"><b>Hydra Sapphire Serum · 30ml</b><small>₹699<s>₹899</s><em>In stock</em></small></span>
            <button type="button" class="sh-us-atc" data-us-act="atc">Add to cart</button>
          </div>
          <div class="sh-us-row" role="group" aria-label="Why shop with us">
            ${usps.map((u, i) => `<button type="button" class="sh-us-usp" data-us-act="usp" data-us-idx="${i}" aria-pressed="${i === state.idx}"><span class="sh-us-ico">${svg(u.icon)}</span>${u.label}<span class="sh-us-usp-sub">${u.sub}</span></button>`).join('')}
          </div>
          <div class="sh-us-detail" data-us-detail aria-live="polite" style="--us-caret:${(state.idx + 0.5) * 25}%">${detailHtml(usps[state.idx])}</div>
          <div class="sh-us-strip" aria-label="Same icons reused in the cart drawer footer">
            <span class="sh-us-strip-label">Cart drawer footer</span>
            ${usps.map((u) => `<span class="sh-us-strip-item"><span class="sh-us-ico">${svg(u.icon)}</span>${u.label}</span>`).join('')}
          </div>
          <div class="sh-us-stats">
            <span class="sh-us-stat"><b>1.6 KB</b><small>Inline SVG for all 5 icons</small></span>
            <span class="sh-us-stat"><b>0</b><small>Extra requests or icon fonts</small></span>
            <span class="sh-us-stat"><b>3 × 3</b><small>Styles × brand colours, one source</small></span>
          </div>
          <div class="sh-sp-bar"><span data-us-status>Tap a USP, switch icon style or brand colour · everything restyles live</span><span class="sh-us-pill">Inline SVG</span></div>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>', 'Brand Matched Icons', 'Custom Liquid schema'));
    };

    return { render, handle };
  })();

  // 06 · Product Page demo. Conversion-first fold: gallery views, variant pricing calculator
  // (size × qty × one-time/subscribe → total, savings, ₹/ml), stock urgency, pincode ETA and CTAs.
  // 15 · Sticky ATC demo. A scrollable mobile PDP; an IntersectionObserver on the
  // main Add to cart slides the sticky bar in once the shopper scrolls past it.
  const stickyDemo = (() => {
    const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const TONE = '#2f5d8a';
    const variants = [
      { label: '30 ml', price: 699, mrp: 899, stock: 8 },
      { label: '50 ml', price: 999, mrp: 1399, stock: 5, tag: 'Best value' },
      { label: 'Duo pack', price: 1199, mrp: 1798, stock: 12, tag: 'Free gift' },
      { label: '100 ml', price: 1799, mrp: 2299, stock: 0 }
    ];
    let state = { v: 0, items: 0, total: 0, shown: false, busy: false, notified: {} };
    const pct = (v) => Math.round((1 - v.price / v.mrp) * 100);
    const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const ICON = {
      bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h12"/>',
      truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      caret: '<path d="m6 9 6 6 6-6"/>',
      plus: '<path d="M12 5v14M5 12h14"/>'
    };

    const q = (root, sel) => root.querySelector(sel);
    const set = (root, sel, text) => root.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
    const status = (root, text) => set(root, '[data-sa-status]', text);

    const atcLabel = (v, where) => {
      if (!v.stock) return state.notified[state.v] ? "✓ We'll notify you" : (where === 'main' ? 'Sold out · Notify me' : 'Notify me when back');
      return where === 'main' ? 'Add to cart' : `Add to cart · ${inr(v.price)}`;
    };

    const sync = (root) => {
      const v = variants[state.v];
      set(root, '[data-sa-price]', inr(v.price));
      set(root, '[data-sa-mrp]', inr(v.mrp));
      set(root, '[data-sa-save]', `${pct(v)}% OFF`);
      set(root, '[data-sa-vlabel]', v.label);
      set(root, '[data-sa-sync]', `${v.label} · ${v.stock ? inr(v.price) : 'Sold out'}`);
      set(root, '[data-sa-cart]', `${state.items} item${state.items === 1 ? '' : 's'} · ${inr(state.total)}`);
      root.querySelectorAll('[data-sa-count]').forEach((el) => { el.textContent = String(state.items); });
      const stock = q(root, '[data-sa-stock]');
      if (stock) {
        stock.textContent = v.stock ? (v.stock <= 8 ? `Only ${v.stock} left in ${v.label}` : 'In stock · ships in 24h') : 'Sold out · back in 7 days';
        stock.classList.toggle('is-out', !v.stock);
      }
      root.querySelectorAll('[data-sa-act="variant"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.saV) === state.v)));
      root.querySelectorAll('[data-sa-act="pick"]').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.saV) === state.v)));
      const main = q(root, '[data-sa-atc="main"]');
      const bar = q(root, '[data-sa-atc="bar"]');
      if (main && !state.busy) main.textContent = atcLabel(v, 'main');
      if (bar && !state.busy) bar.textContent = atcLabel(v, 'bar');
      [main, bar].forEach((b) => b?.classList.toggle('is-out', !v.stock));
    };

    const setShown = (root, shown) => {
      if (state.shown === shown) return;
      state.shown = shown;
      const bar = q(root, '[data-sa-sticky]');
      if (bar) {
        bar.classList.toggle('is-shown', shown);
        bar.setAttribute('aria-hidden', String(!shown));
        bar.inert = !shown;
      }
      if (!shown) toggleSheet(root, false);
      const trig = q(root, '[data-sa-trigger]');
      if (trig) {
        trig.classList.toggle('is-on', shown);
        trig.lastChild.textContent = shown ? 'Scrolled past buy box · bar shown' : 'Buy box in view · bar hidden';
      }
      set(root, '[data-sa-pill]', shown ? 'Sticky bar visible' : 'Bar hidden');
      status(root, shown
        ? 'Main Add to cart left the viewport · sticky bar slid in without shifting the layout'
        : 'Main Add to cart is visible again · sticky bar tucked away');
    };

    const toggleSheet = (root, open) => {
      const sheet = q(root, '[data-sa-sheet]');
      const btn = q(root, '[data-sa-act="sheet"]');
      if (!sheet) return;
      const next = open === undefined ? !sheet.classList.contains('is-open') : open;
      sheet.classList.toggle('is-open', next);
      sheet.inert = !next;
      btn?.setAttribute('aria-expanded', String(next));
    };

    const toast = (root, text) => {
      const el = q(root, '[data-sa-toast]');
      if (!el) return;
      el.querySelector('span').textContent = text;
      el.classList.add('is-on');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('is-on'), 2200);
    };

    const scrollPast = (root) => {
      const scroller = q(root, '[data-sa-scroll]');
      const box = q(root, '[data-sa-buybox]');
      if (!scroller || !box) return;
      scroller.scrollTo({ top: box.offsetTop + box.offsetHeight + scroller.clientHeight * 0.25, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    const addToCart = (root, from) => {
      const v = variants[state.v];
      const main = q(root, '[data-sa-atc="main"]');
      const bar = q(root, '[data-sa-atc="bar"]');
      if (!v.stock) {
        state.notified[state.v] = true;
        sync(root);
        status(root, `Back-in-stock alert saved for ${v.label} · sold-out variants never block the bar`);
        return;
      }
      if (state.busy) return;
      state.busy = true;
      [main, bar].forEach((b) => { if (b) { b.classList.add('is-loading'); b.textContent = 'Adding…'; } });
      status(root, `POST /cart/add.js · ${v.label} from the ${from === 'bar' ? 'sticky bar' : 'main buy box'}`);
      setTimeout(() => {
        if (!root.isConnected) return;
        state.items += 1;
        state.total += v.price;
        [main, bar].forEach((b) => { if (b) { b.classList.remove('is-loading'); b.classList.add('is-added'); b.textContent = '✓ Added'; } });
        root.querySelectorAll('[data-sa-count]').forEach((el) => { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); });
        toast(root, `${v.label} added · ${state.items} in cart`);
        status(root, `Added ${v.label} · cart ${state.items} item${state.items === 1 ? '' : 's'} (${inr(state.total)}) · slide cart can open from here`);
        setTimeout(() => {
          if (!root.isConnected) return;
          state.busy = false;
          [main, bar].forEach((b) => b?.classList.remove('is-added'));
          sync(root);
        }, 1300);
        sync(root);
      }, reduceMotion ? 150 : 650);
    };

    const handle = (target, root) => {
      const act = target.dataset.saAct;
      if (act === 'variant' || act === 'pick') {
        state.v = Number(target.dataset.saV);
        if (act === 'pick') toggleSheet(root, false);
        sync(root);
        const v = variants[state.v];
        status(root, `${v.label} selected ${act === 'pick' ? 'in the sticky bar' : 'on the PDP'} · both selectors stay in sync`);
      } else if (act === 'sheet') {
        toggleSheet(root);
      } else if (act === 'atc') {
        addToCart(root, target.dataset.saAtc);
      } else if (act === 'buy') {
        status(root, 'Buy it now → skips the cart and opens express checkout with this variant');
      } else if (act === 'replay') {
        const scroller = q(root, '[data-sa-scroll]');
        if (!scroller) return;
        scroller.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        setTimeout(() => { if (root.isConnected) scrollPast(root); }, reduceMotion ? 50 : 1100);
      } else if (act === 'acc') {
        const row = target.closest('.sh-sa-acc-row');
        const open = !row.classList.contains('is-open');
        row.classList.toggle('is-open', open);
        target.setAttribute('aria-expanded', String(open));
      }
    };

    const mount = (root) => {
      sync(root);
      const scroller = q(root, '[data-sa-scroll]');
      const mainAtc = q(root, '[data-sa-atc="main"]');
      const bar = q(root, '[data-sa-sticky]');
      if (bar) bar.inert = true;
      const sheet = q(root, '[data-sa-sheet]');
      if (sheet) sheet.inert = true;
      if (!scroller || !mainAtc) return;
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(([entry]) => {
          if (!root.isConnected) { io.disconnect(); return; }
          const past = !entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
          setShown(root, past);
        }, { root: scroller, threshold: 0 });
        io.observe(mainAtc);
      }
      // rAF-throttled fallback so the bar also reacts where observer callbacks are delayed.
      let ticking = false;
      scroller.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          if (!root.isConnected) return;
          setShown(root, mainAtc.getBoundingClientRect().bottom < scroller.getBoundingClientRect().top);
        });
      }, { passive: true });
      if (!reduceMotion) setTimeout(() => { if (root.isConnected) scrollPast(root); }, 1200);
    };

    const render = () => {
      state = { v: 0, items: 0, total: 0, shown: false, busy: false, notified: {} };
      const art = packshotSvg('#e7edf3', TONE);
      const thumb = packshotSvg('#e7edf3', TONE);
      const accRows = [
        ['Key benefits', '72-hour hydration, plumper skin in 7 days, non-sticky finish.'],
        ['How to use', '2–3 drops on damp skin, morning and night, before moisturiser.'],
        ['Ingredients', 'Hyaluronic acid (3 weights), Panthenol B5, Niacinamide 2%.'],
        ['Shipping & returns', 'Free shipping over ₹499 · 7-day easy returns · COD available.']
      ];
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-sa">
          <div class="sh-sa-phone">
            <div class="sh-sa-statusbar" aria-hidden="true"><span>9:41</span><span class="sh-sa-sys"><i></i><i></i><i></i><b>5G</b><em></em></span></div>
            <div class="sh-sa-head">
              <span class="sh-sa-ico">${icon(ICON.menu)}</span>
              <b>yourbrand</b>
              <span class="sh-sa-ico sh-sa-bag">${icon(ICON.bag)}<i data-sa-count>0</i></span>
            </div>
            <div class="sh-sa-toast" data-sa-toast role="status">${icon(ICON.check)}<span>Added to cart</span><b>View cart</b></div>
            <div class="sh-sa-scroll" data-sa-scroll tabindex="0" aria-label="Scrollable demo product page">
              <div class="sh-sa-gallery">${art}<span class="sh-sa-flag">Bestseller</span><span class="sh-sa-dots" aria-hidden="true"><i class="is-on"></i><i></i><i></i><i></i></span></div>
              <div class="sh-sa-pdp">
                <span class="sh-sa-over">Hydration · Hyaluronic + B5</span>
                <strong class="sh-sa-title">Hydra Sapphire Serum</strong>
                <span class="sh-sa-stars">★★★★★ <em>4.8 · 1,284 reviews</em></span>
                <div class="sh-sa-price"><b data-sa-price>₹699</b><s data-sa-mrp>₹899</s><em data-sa-save>22% OFF</em></div>
                <span class="sh-sa-tax">Inclusive of all taxes</span>
                <span class="sh-sa-label">Size: <b data-sa-vlabel>30 ml</b></span>
                <div class="sh-sa-chips" role="group" aria-label="Demo size">
                  ${variants.map((v, i) => `<button type="button" class="sh-sa-chip${v.stock ? '' : ' is-soldout'}" data-sa-act="variant" data-sa-v="${i}" aria-pressed="${i === 0}">${escapeHtml(v.label)}${v.tag ? `<em>${escapeHtml(v.tag)}</em>` : ''}</button>`).join('')}
                </div>
                <span class="sh-sa-stock" data-sa-stock>Only 8 left in 30 ml</span>
                <div class="sh-sa-buybox" data-sa-buybox>
                  <button type="button" class="sh-sa-atc" data-sa-act="atc" data-sa-atc="main">Add to cart</button>
                  <button type="button" class="sh-sa-buy" data-sa-act="buy">Buy it now</button>
                </div>
                <span class="sh-sa-ship">${icon(ICON.truck)}Free delivery by Thu · COD available</span>
                <div class="sh-sa-acc">
                  ${accRows.map(([h, b]) => `<div class="sh-sa-acc-row"><button type="button" data-sa-act="acc" aria-expanded="false"><span>${escapeHtml(h)}</span>${icon(ICON.plus)}</button><p>${escapeHtml(b)}</p></div>`).join('')}
                </div>
                <div class="sh-sa-rev">
                  <span>★★★★★ <b>Verified buyer</b></span>
                  <p>“Absorbs in seconds and my skin stays plump all day. On my third bottle.”</p>
                  <small>Riya S. · Mumbai</small>
                </div>
                <span class="sh-sa-sub">You may also like</span>
                <div class="sh-sa-recs">
                  <div>${packshotSvg('#efe9e1', '#8a6a4f')}<b>Barrier Cream</b><span>₹549</span></div>
                  <div>${packshotSvg('#e9efe6', '#4a6b59')}<b>Gel Cleanser</b><span>₹349</span></div>
                </div>
                <span class="sh-sa-foot">© yourbrand · Secure checkout</span>
              </div>
            </div>
            <div class="sh-sa-sheet" data-sa-sheet role="radiogroup" aria-label="Choose size in sticky bar">
              <span class="sh-sa-sheet-h">Select size</span>
              ${variants.map((v, i) => `<button type="button" role="radio" data-sa-act="pick" data-sa-v="${i}" aria-checked="${i === 0}"><span>${escapeHtml(v.label)}</span><b>${v.stock ? inr(v.price) : 'Sold out'}</b></button>`).join('')}
            </div>
            <div class="sh-sa-sticky" data-sa-sticky aria-hidden="true">
              <div class="sh-sa-sticky-row">
                <span class="sh-sa-thumb">${thumb}</span>
                <button type="button" class="sh-sa-vbtn" data-sa-act="sheet" aria-expanded="false" aria-label="Change size"><span>Hydra Sapphire Serum</span><b><span data-sa-vlabel>30 ml</span>${icon(ICON.caret)}</b></button>
                <span class="sh-sa-sprice"><b data-sa-price>₹699</b><s data-sa-mrp>₹899</s></span>
              </div>
              <button type="button" class="sh-sa-sbtn" data-sa-act="atc" data-sa-atc="bar">Add to cart · ₹699</button>
            </div>
            <span class="sh-sa-home" aria-hidden="true"></span>
          </div>
          <div class="sh-sa-panel">
            <span class="sh-sa-kick">Live state</span>
            <div class="sh-sa-row"><span>Trigger</span><b data-sa-trigger><i></i><span>Buy box in view · bar hidden</span></b></div>
            <div class="sh-sa-row"><span>Variant sync</span><b data-sa-sync>30 ml · ₹699</b></div>
            <div class="sh-sa-row"><span>Cart</span><b data-sa-cart>0 items · ₹0</b></div>
            <div class="sh-sa-row"><span>Layout shift</span><b>CLS 0.00</b></div>
            <button type="button" class="sh-sa-replay" data-sa-act="replay">▶ Replay scroll</button>
            <ul class="sh-sa-notes">
              <li>IntersectionObserver on the main Add to cart</li>
              <li>Mirrors variant, price &amp; stock live</li>
              <li>Safe-area padding for iOS home bar</li>
            </ul>
          </div>
        </div>
        <div class="sh-sp-bar"><span data-sa-status>Scroll the phone · the bar slides in once the main Add to cart leaves view</span><span class="sh-sp-pill sh-sp-pill--dark" data-sa-pill>Bar hidden</span></div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39h9.72L23 6H6"/>', 'Live Variant Sync', 'Reads option state live')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Safe-Area Padded', 'Clean iOS/Android bottom'));
    };

    return { render, handle, mount };
  })();

  // 08 · Product Page Stories demo. A mobile PDP with an Instagram-style story player:
  // segmented progress, auto-advance, tap left/right to skip, pause/mute, seen rings and a shoppable tag.
  const storiesDemo = (() => {
    const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const STORY_MAX = 8;
    const PRICE = 1499;
    const MRP = 2199;
    const stories = [
      { title: 'On neck', caption: 'Sits at the collarbone · 18-inch chain', copy: 'An on-body clip answers “how big is it really?” right next to the price.', video: 'https://cdn.shopify.com/videos/c/o/v/20915f60d453475f9a902481158e9aa0.mp4', tint: '#e3eaf5', icon: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z"/>' },
      { title: 'Stack it', caption: 'Pairs with the matching link bracelet', copy: 'A styling story cross-sells the bracelet without sending shoppers to another page.', video: 'https://cdn.shopify.com/videos/c/o/v/4b10d03fb36944448126b104f350632b.mp4', tint: '#ece6f3', icon: '<path d="m12 3 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/>' },
      { title: 'Close-up', caption: 'Hand-polished 925 silver · hallmarked', copy: 'Macro detail proves the finish and craftsmanship that flat photos miss.', video: 'https://cdn.shopify.com/videos/c/o/v/a6902ec91c6a4093b7958337fe219d12.mp4', tint: '#eceeef', icon: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' },
      { title: 'Festive', caption: 'Styled for festive and wedding looks', copy: 'Occasion footage turns campaign reels into a tappable shopping highlight.', video: 'https://cdn.shopify.com/videos/c/o/v/260ab1fd724d45f3b0d19b13049bcf8c.mp4', tint: '#f4e3e6', icon: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>' }
    ];
    const ICON = {
      pause: '<path d="M9 6v12M15 6v12"/>',
      play: '<path class="fill" d="M8 5v14l11-7z"/>',
      muted: '<path class="fill" d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
      sound: '<path class="fill" d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'
    };
    let state = null;

    const q = (root, sel) => root.querySelector(sel);
    const qa = (root, sel) => [...root.querySelectorAll(sel)];
    const status = (root, text) => { const el = q(root, '[data-st-status]'); if (el) el.textContent = text; };
    const syncCtrl = (root) => {
      const pause = q(root, '[data-st-act="pause"]');
      const mute = q(root, '[data-st-act="mute"]');
      if (pause) {
        pause.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${state.paused ? ICON.play : ICON.pause}</svg>`;
        pause.setAttribute('aria-label', state.paused ? 'Play story' : 'Pause story');
      }
      if (mute) {
        mute.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${state.muted ? ICON.muted : ICON.sound}</svg>`;
        mute.setAttribute('aria-label', state.muted ? 'Unmute story' : 'Mute story');
      }
      q(root, '.sh-st-player')?.classList.toggle('is-paused', state.paused);
    };

    const show = (root, idx, how = 'tap') => {
      const n = stories.length;
      state.i = (idx + n) % n;
      state.seen.add(state.i);
      const s = stories[state.i];
      const video = q(root, '[data-st-video]');
      qa(root, '.sh-st-segs b').forEach((b, k) => { b.style.width = k < state.i ? '100%' : '0%'; });
      qa(root, '[data-st-act="pick"]').forEach((b) => {
        const k = Number(b.dataset.stIdx);
        b.setAttribute('aria-pressed', String(k === state.i));
        b.classList.toggle('is-seen', state.seen.has(k) && k !== state.i);
      });
      const set = (sel, v) => { const el = q(root, sel); if (el) el.textContent = v; };
      set('[data-st-caption]', s.caption);
      set('[data-st-now]', s.title);
      set('[data-st-copy]', s.copy);
      set('[data-st-count]', `Story ${state.i + 1} / ${n}`);
      if (video) {
        video.src = s.video;
        video.muted = state.muted;
        if (state.paused) {
          video.addEventListener('loadedmetadata', () => { try { video.currentTime = 0.4; } catch (_) {} }, { once: true });
        } else {
          playSnippetVideo(video, !state.muted);
        }
      }
      const verb = how === 'auto' ? 'Auto-advanced to' : 'Now playing';
      status(root, `${verb} “${s.title}” · ${state.seen.size} of ${n} highlights watched`);
    };

    const handle = (target, root) => {
      const act = target.dataset.stAct;
      const video = q(root, '[data-st-video]');
      if (act === 'pick') {
        show(root, Number(target.dataset.stIdx));
      } else if (act === 'prev' || act === 'next') {
        show(root, state.i + (act === 'next' ? 1 : -1));
      } else if (act === 'pause') {
        state.paused = !state.paused;
        if (video) {
          if (state.paused) video.pause();
          else playSnippetVideo(video, !state.muted);
        }
        syncCtrl(root);
        status(root, state.paused ? 'Story paused · progress bar holds its place' : `Resumed “${stories[state.i].title}”`);
      } else if (act === 'mute') {
        state.muted = !state.muted;
        if (video) video.muted = state.muted;
        syncCtrl(root);
        status(root, state.muted ? 'Muted · stories autoplay silently by default' : 'Sound on for this story');
      } else if (act === 'shop' || act === 'atc') {
        state.bag += 1;
        const bag = q(root, '[data-st-bag]');
        if (bag) bag.textContent = `Bag · ${state.bag}`;
        const label = act === 'shop' ? 'Shop' : `Add to cart · ${inr(PRICE)}`;
        target.classList.add('is-added');
        target.textContent = act === 'shop' ? '✓ Added' : '✓ Added to cart';
        setTimeout(() => { if (target.isConnected) { target.classList.remove('is-added'); target.textContent = label; } }, 1400);
        status(root, `Added from ${act === 'shop' ? `the “${stories[state.i].title}” story tag` : 'the PDP buy box'} · story keeps playing, no page reload`);
      }
    };

    const mount = (root) => {
      const video = q(root, '[data-st-video]');
      const player = q(root, '.sh-st-player');
      // Decode one frame per highlight thumbnail; the tinted icon shows until it is ready.
      qa(root, '.sh-st-thumb video').forEach((v) => {
        v.addEventListener('loadedmetadata', () => { try { v.currentTime = Math.min(1, (v.duration || 2) / 3); } catch (_) {} }, { once: true });
        v.addEventListener('seeked', () => v.parentElement?.classList.add('is-ready'), { once: true });
      });
      if (video) {
        let advancing = false;
        video.addEventListener('timeupdate', () => {
          const limit = Math.min(video.duration || STORY_MAX, STORY_MAX);
          const bar = qa(root, '.sh-st-segs b')[state.i];
          if (bar) bar.style.width = `${Math.min(1, video.currentTime / limit) * 100}%`;
          if (!advancing && !video.paused && video.currentTime >= limit) {
            advancing = true;
            show(root, state.i + 1, 'auto');
            advancing = false;
          }
        });
        video.addEventListener('ended', () => { if (!state.paused) show(root, state.i + 1, 'auto'); });
      }
      if (player && video && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(([entry]) => {
          if (!player.isConnected) { io.disconnect(); return; }
          if (!entry.isIntersecting) video.pause();
          else if (!state.paused && video.paused) playSnippetVideo(video, !state.muted);
        }, { threshold: 0.2 });
        io.observe(player);
      }
      syncCtrl(root);
      show(root, 0);
      status(root, reduceMotion ? 'Tap play or a highlight to watch · autoplay off (reduced motion)' : 'Tap the right side to skip, left to go back · each story auto-advances');
    };

    const render = () => {
      state = { i: 0, seen: new Set(), paused: reduceMotion, muted: true, bag: 0 };
      const thumb = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#eef1f6"/><path d="M7 3c2 13 8 19 13 19S31 16 33 3" fill="none" stroke="#b4bcc8" stroke-width="1.3"/><g transform="translate(9.8 16.6) scale(.85)"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z" fill="#1f4fa3" stroke="#d3d9e2" stroke-width="1.4"/><path d="M7.5 10.5c.6-1.6 1.8-2.4 3-2.4" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/></g></svg>';
      return wrapPreviewStage('yourbrand.com/products/sapphire-heart-pendant', `
        <div class="sh-sp-top"><strong>Stories on the product page</strong><span class="sh-sp-pill" data-st-bag>Bag · 0</span></div>
        <div class="sh-st">
          <div class="sh-st-player">
            <video class="sh-st-video sh-sp-story-video" data-st-video muted playsinline preload="metadata" aria-label="Product story video"></video>
            <span class="sh-st-scrim" aria-hidden="true"></span>
            <span class="sh-st-segs" aria-hidden="true">${stories.map(() => '<i><b></b></i>').join('')}</span>
            <div class="sh-st-head">
              <span class="sh-st-avatar" aria-hidden="true">YB</span>
              <span class="sh-st-handle"><b>yourbrand</b><small>Sapphire Heart Pendant</small></span>
              <span class="sh-st-ctrl"><button type="button" data-st-act="pause" aria-label="Pause story"></button><button type="button" data-st-act="mute" aria-label="Unmute story"></button></span>
            </div>
            <button type="button" class="sh-st-tap sh-st-tap--prev" data-st-act="prev" aria-label="Previous story"></button>
            <button type="button" class="sh-st-tap sh-st-tap--next" data-st-act="next" aria-label="Next story"></button>
            <span class="sh-st-bigplay" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
            <span class="sh-st-caption" data-st-caption aria-live="polite"></span>
            <div class="sh-st-tag">
              <span class="sh-st-tag-thumb">${thumb}</span>
              <span class="sh-st-tag-copy"><b>Sapphire Heart Pendant</b><small>${inr(PRICE)} <s>${inr(MRP)}</s></small></span>
              <button type="button" class="sh-st-shop" data-st-act="shop">Shop</button>
            </div>
          </div>
          <div class="sh-st-info">
            <span class="sh-st-over">Fine silver jewellery</span>
            <span class="sh-st-title">Sapphire Heart Pendant · 925 Silver</span>
            <span class="sh-st-rating">★★★★★ <span>4.8 · 862 reviews</span></span>
            <span class="sh-st-price"><strong>${inr(PRICE)}</strong><s>${inr(MRP)}</s><em>SAVE 32%</em></span>
            <span class="sh-st-label">Story highlights <em data-st-count>Story 1 / ${stories.length}</em></span>
            <div class="sh-st-rail" role="group" aria-label="Product story highlights">
              ${stories.map((s, i) => `
                <button type="button" class="sh-st-bubble" data-st-act="pick" data-st-idx="${i}" aria-pressed="${i === 0}">
                  <span class="sh-st-ring"><span class="sh-st-thumb" style="--tint:${s.tint}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.icon}</svg><video muted playsinline preload="metadata" aria-hidden="true" tabindex="-1" src="${s.video}"></video></span></span>
                  <span>${escapeHtml(s.title)}</span>
                </button>`).join('')}
            </div>
            <div class="sh-st-now"><small>Now viewing</small><strong data-st-now>${stories[0].title}</strong><p data-st-copy>${stories[0].copy}</p></div>
            <button type="button" class="sh-st-atc" data-st-act="atc">Add to cart · ${inr(PRICE)}</button>
            <div class="sh-st-proof"><span>✓ BIS hallmarked</span><span>✓ Free gift box</span></div>
          </div>
        </div>
        <div class="sh-sp-bar"><span data-st-status>Loading product stories…</span><span class="sh-sp-pill sh-sp-pill--dark">${stories.length} highlights</span></div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8"/>', 'PDP Objection Crusher', 'No leaving product page')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Tap Story Switching', 'Section blocks in OS 2.0'));
    };

    return { render, handle, mount };
  })();

  const pdpDemo = (() => {
    const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const TONE = '#4a6b59';
    const variants = [
      { ml: 15, price: 449, mrp: 549, stock: 24, scale: 0.72 },
      { ml: 30, price: 699, mrp: 899, stock: 8, scale: 0.86, tag: 'Bestseller' },
      { ml: 50, price: 999, mrp: 1399, stock: 5, scale: 1, tag: 'Best value', value: true }
    ];
    const views = [['front', 'Front'], ['texture', 'Texture'], ['sizes', 'Size guide']];
    let state = { v: 1, qty: 1, sub: false, view: 'front', added: false };

    const bottle = (tone, s, x = 60, base = 104, attr = '') => `<g ${attr} style="transform-origin:${x}px ${base}px;transform:scale(${s})"><ellipse cx="${x}" cy="${base + 1}" rx="24" ry="3.5" fill="rgba(20,40,30,.16)"/><rect x="${x - 8}" y="${base - 84}" width="16" height="13" rx="3" fill="#1e3528"/><rect x="${x - 20}" y="${base - 73}" width="40" height="73" rx="10" fill="${tone}"/><rect x="${x - 14}" y="${base - 52}" width="28" height="24" rx="3" fill="#f5f3e7"/><path d="M${x - 8} ${base - 44}h16m-12 6h8" stroke="${tone}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    const viewSvg = (view, vIdx) => {
      const halo = '<circle cx="60" cy="60" r="42" fill="rgba(255,255,255,.5)"/>';
      if (view === 'texture') {
        return `<svg viewBox="0 0 120 120" aria-hidden="true">${halo}<path d="M26 76c0-20 16-36 34-36s34 16 34 36-16 24-34 24-34-4-34-24Z" fill="#cfe3ef"/><path d="M38 72c2-10 10-18 20-20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="77" cy="64" r="4" fill="#fff" opacity=".75"/><circle cx="68" cy="85" r="2.5" fill="#fff" opacity=".6"/><path d="M60 12v14" stroke="#1e3528" stroke-width="6" stroke-linecap="round"/><path d="M60 27c-3 5-5 8-5 11a5 5 0 0 0 10 0c0-3-2-6-5-11Z" fill="#9cc6e0"/></svg>`;
      }
      if (view === 'sizes') {
        const xs = [30, 60, 92];
        return `<svg viewBox="0 0 120 120" aria-hidden="true">${halo}${variants.map((v, i) => bottle(i === vIdx ? TONE : '#b9c7be', v.scale * 0.62, xs[i], 104)).join('')}</svg>`;
      }
      return `<svg viewBox="0 0 120 120" aria-hidden="true">${halo}${bottle(TONE, variants[vIdx].scale, 60, 104, 'data-pd-bottle')}</svg>`;
    };

    const calc = () => {
      const v = variants[state.v];
      const total = Math.round(v.price * state.qty * (state.sub ? 0.9 : 1));
      const mrp = v.mrp * state.qty;
      return { v, total, mrp, pct: Math.round(((mrp - total) / mrp) * 100), perMl: (total / (v.ml * state.qty)).toFixed(1) };
    };

    const sync = (root) => {
      const c = calc();
      const q = (sel) => root.querySelector(sel);
      const set = (sel, v) => { const el = q(sel); if (el) el.textContent = v; };
      set('[data-pd-total]', inr(c.total));
      set('[data-pd-mrp]', inr(c.mrp));
      set('[data-pd-save]', `SAVE ${c.pct}%`);
      set('[data-pd-sale]', `−${c.pct}%`);
      set('[data-pd-pill]', `${inr(c.perMl)}/ml`);
      const unit = q('[data-pd-unit]');
      if (unit) unit.innerHTML = `<b>${inr(c.perMl)}/ml</b> · ${state.sub ? 'Subscribe &amp; save 10% applied' : 'Inclusive of all taxes'}`;
      set('[data-pd-size-label]', `${c.v.ml}ml selected`);
      root.querySelectorAll('[data-pd-act="size"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.pdIdx) === state.v)));
      root.querySelectorAll('[data-pd-act="plan"]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.pdPlan === 'sub') === state.sub)));
      set('[data-pd-qty]', String(state.qty));
      const dec = q('[data-pd-act="dec"]');
      const inc = q('[data-pd-act="inc"]');
      if (dec) dec.disabled = state.qty <= 1;
      if (inc) inc.disabled = state.qty >= Math.min(5, c.v.stock);
      const stock = q('[data-pd-stock]');
      if (stock) {
        const low = c.v.stock <= 10;
        stock.textContent = low ? `Only ${c.v.stock} left in ${c.v.ml}ml · selling fast` : `In stock · ships within 24 hours`;
        stock.classList.toggle('is-ok', !low);
      }
      const atc = q('[data-pd-act="atc"]');
      if (atc) {
        atc.classList.remove('is-added');
        atc.textContent = `Add to cart · ${inr(c.total)}`;
      }
      root.querySelectorAll('[data-pd-bottle]').forEach((g) => { g.style.transform = `scale(${c.v.scale})`; });
      if (state.view === 'sizes') {
        const main = q('[data-pd-main-art]');
        if (main) main.innerHTML = viewSvg('sizes', state.v);
      }
      return c;
    };

    const status = (root, text) => {
      const st = root.querySelector('[data-pd-status]');
      if (st) st.textContent = text;
    };

    const checkPin = (root) => {
      const input = root.querySelector('[data-pd-pin]');
      const eta = root.querySelector('[data-pd-eta]');
      const val = (input?.value || '').trim();
      if (!eta) return;
      if (!/^[1-9]\d{5}$/.test(val)) {
        eta.textContent = 'Enter a valid 6-digit pincode';
        eta.classList.add('is-error');
        status(root, 'Pincode rejected · validated before any courier API call');
        return;
      }
      const d = new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      const c = calc();
      eta.textContent = `✓ Delivery by ${d} · ${c.total >= 499 ? 'Free shipping' : '₹49 shipping'} · COD available`;
      eta.classList.remove('is-error');
      status(root, `${val} serviceable · ETA shown above the buy button`);
    };

    const handle = (target, root) => {
      const act = target.dataset.pdAct;
      if (act === 'size') {
        state.v = Number(target.dataset.pdIdx);
        state.qty = Math.min(state.qty, variants[state.v].stock);
        const c = sync(root);
        status(root, `${c.v.ml}ml selected · price, ₹/ml, stock and gallery updated from variant JSON`);
      } else if (act === 'inc' || act === 'dec') {
        state.qty = Math.max(1, Math.min(5, state.qty + (act === 'inc' ? 1 : -1)));
        const c = sync(root);
        status(root, `Qty ${state.qty} · ${inr(c.total)} total, recalculated client-side without a reload`);
        (target.disabled ? root.querySelector(`[data-pd-act="${act === 'inc' ? 'dec' : 'inc'}"]`) : target)?.focus({ preventScroll: true });
      } else if (act === 'plan') {
        state.sub = target.dataset.pdPlan === 'sub';
        const c = sync(root);
        status(root, state.sub ? `Subscribe & save · ${inr(c.total)} every 30 days via a selling plan, skip or cancel anytime` : 'One-time purchase selected');
      } else if (act === 'view') {
        state.view = target.dataset.pdView;
        root.querySelectorAll('[data-pd-act="view"]').forEach((b) => b.setAttribute('aria-pressed', String(b === target)));
        const main = root.querySelector('[data-pd-main]');
        const art = root.querySelector('[data-pd-main-art]');
        if (art) art.innerHTML = viewSvg(state.view, state.v);
        const label = root.querySelector('[data-pd-view-label]');
        if (label) label.textContent = target.getAttribute('aria-label');
        if (main) { main.classList.remove('is-swap'); void main.offsetWidth; main.classList.add('is-swap'); }
        status(root, `${target.getAttribute('aria-label')} · lazy-loaded responsive media`);
      } else if (act === 'pin') {
        checkPin(root);
      } else if (act === 'atc') {
        const c = calc();
        target.classList.add('is-added');
        target.textContent = '✓ Added to cart';
        status(root, `Added ${state.qty} × ${c.v.ml}ml${state.sub ? ' on subscription' : ''} via /cart/add.js · ${inr(c.total)}`);
      } else if (act === 'now') {
        status(root, 'Buy now → skips the cart and opens express checkout with this variant');
      }
    };

    const mount = (root) => {
      sync(root);
      root.querySelector('[data-pd-pin]')?.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        checkPin(root);
      });
    };

    const render = () => {
      state = { v: 1, qty: 1, sub: false, view: 'front', added: false };
      return wrapPreviewStage('yourbrand.com/products/hydra-sapphire-serum', `
        <div class="sh-pd">
          <div class="sh-pd-fold">
            <div class="sh-pd-gallery">
              <div class="sh-pd-main" data-pd-main>
                <span data-pd-main-art style="display:contents">${viewSvg('front', state.v)}</span>
                <span class="sh-pd-badges"><span class="sh-pd-badge">BESTSELLER</span><span class="sh-pd-badge is-sale" data-pd-sale>−22%</span></span>
                <span class="sh-pd-view" data-pd-view-label>Front</span>
              </div>
              <div class="sh-pd-thumbs" role="group" aria-label="Product images">
                ${views.map(([id, label]) => `<button type="button" class="sh-pd-thumb" data-pd-act="view" data-pd-view="${id}" aria-label="${label}" aria-pressed="${id === state.view}">${viewSvg(id, state.v)}</button>`).join('')}
              </div>
            </div>
            <div class="sh-pd-info">
              <span class="sh-pd-brand">Blueslag Skin Lab</span>
              <div class="sh-pd-name">Hydra Sapphire Serum</div>
              <div class="sh-pd-rating">★★★★★ <span>4.9 · 1,420 verified reviews</span></div>
              <ul class="sh-pd-points"><li>72h hydration with 5% niacinamide</li><li>Repairs the barrier with ceramide NP</li><li>Fragrance-free · dermatologist tested</li></ul>
              <div class="sh-pd-price"><strong data-pd-total>₹699</strong><s data-pd-mrp>₹899</s><span class="sh-pd-save" data-pd-save>SAVE 22%</span></div>
              <div class="sh-pd-unit" data-pd-unit></div>
              <div class="sh-pd-label">Size <em data-pd-size-label>30ml selected</em></div>
              <div class="sh-pd-sizes" role="group" aria-label="Choose size">
                ${variants.map((v, i) => `<button type="button" class="sh-pd-size" data-pd-act="size" data-pd-idx="${i}" aria-pressed="${i === state.v}">${v.tag ? `<i class="${v.value ? 'is-value' : ''}">${v.tag}</i>` : ''}${v.ml}ml<small>${inr(v.price)} · ${inr((v.price / v.ml).toFixed(1))}/ml</small></button>`).join('')}
              </div>
              <div class="sh-pd-buyrow">
                <span class="sh-pd-qty"><button type="button" data-pd-act="dec" aria-label="Decrease quantity">−</button><output data-pd-qty aria-live="polite">1</output><button type="button" data-pd-act="inc" aria-label="Increase quantity">+</button></span>
                <span class="sh-pd-plan" role="group" aria-label="Purchase option">
                  <button type="button" data-pd-act="plan" data-pd-plan="once" aria-pressed="true">One-time</button>
                  <button type="button" data-pd-act="plan" data-pd-plan="sub" aria-pressed="false">Subscribe <b>−10%</b></button>
                </span>
              </div>
              <div class="sh-pd-stock" data-pd-stock></div>
              <div class="sh-pd-pin"><input type="text" inputmode="numeric" maxlength="6" value="400001" aria-label="Delivery pincode" data-pd-pin><button type="button" data-pd-act="pin">Check</button></div>
              <div class="sh-pd-eta" data-pd-eta aria-live="polite">Check delivery date &amp; COD for your pincode</div>
              <div class="sh-pd-ctas">
                <button type="button" class="sh-pd-atc" data-pd-act="atc">Add to cart · ₹699</button>
                <button type="button" class="sh-pd-now" data-pd-act="now">Buy now</button>
              </div>
              <div class="sh-pd-proof"><span>✓ COD available</span><span>✓ 7-day returns</span><span>✓ Secure UPI &amp; cards</span></div>
            </div>
          </div>
          <div class="sh-sp-bar"><span data-pd-status>Pick a size, quantity or plan · price per ml recalculates live</span><span class="sh-pd-pill" data-pd-pill>₹23.3/ml</span></div>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>', 'Native Product Form', 'Variant + selling plan aware'));
    };

    return { render, handle, mount };
  })();

  const featureMeta = {
    uiux: {
      kicker: '01 · STOREFRONT & UI/UX PREVIEW SNIPPET',
      title: 'Custom UI/UX',
      tag: 'OS 2.0 · Responsive Liquid',
      summary: 'Thumb-first navigation, predictive search drawers, custom swatches & responsive mobile grids built cleanly in Liquid.',
      jumpHref: '#sh-hero',
      jumpText: 'View UI/UX Overview →',
      reqText: 'Request Custom UI/UX ↗'
    },
    reels: (() => {
      const icons = {
        dress: '<path d="M9 3h6l-1 4 4 13H6l4-13-1-4Z"/><path d="M10 7h4"/>',
        kurta: '<path d="M8 3h8l3 4-2 2v12H7V9L5 7l3-4Z"/><path d="M12 3v6"/>',
        mould: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z"/>',
        spice: '<path d="M8 8h8l1 12H7L8 8Z"/><path d="M9 8V5h6v3"/><path d="M10 13h4"/>'
      };
      const reels = [
        {
          src: 'https://cdn.shopify.com/videos/c/o/v/260ab1fd724d45f3b0d19b13049bcf8c.mp4#t=0.1',
          aria: 'Festive maxi dress reel',
          title: 'Festive Twirl',
          caption: 'Festive twirl edit',
          views: '24.6K',
          product: 'Floral Anarkali Maxi',
          price: '₹2,499',
          compare: '₹3,299',
          icon: icons.dress,
          tint: '#f3e3e6'
        },
        {
          src: 'https://cdn.shopify.com/videos/c/o/v/3a203e5b8ae64fb78c800a2330a20772.mp4#t=0.1',
          aria: 'Chikankari kurta set reel',
          title: 'Chikankari Drop',
          caption: 'Chikankari drop',
          views: '18.2K',
          product: 'Chikankari Kurta Set',
          price: '₹1,899',
          compare: '₹2,499',
          icon: icons.kurta,
          tint: '#f6eef5'
        },
        {
          src: 'https://cdn.shopify.com/videos/c/o/v/a7adc4fbf4154c2789e8538ed3b6bdeb.mp4#t=0.1',
          aria: 'Resin art silicone mould reel',
          title: 'Resin Art DIY',
          caption: 'Resin art in 60 sec',
          views: '41.3K',
          product: 'Heart Tray Silicone Mould',
          price: '₹349',
          compare: '₹449',
          icon: icons.mould,
          tint: '#f4ece6'
        },
        {
          src: 'https://cdn.shopify.com/videos/c/o/v/64981848518b47c4bf3ded34d80b676c.mp4#t=0.1',
          aria: 'Homestyle dal masala food reel',
          title: 'Ghar Ka Khana',
          caption: 'Ghar jaisa swaad',
          views: '12.9K',
          product: 'Homestyle Dal Masala',
          price: '₹199',
          compare: '₹249',
          icon: icons.spice,
          tint: '#fbf1d9'
        }
      ];
      const statusFor = (r) => `${r.title} · tagged ${r.product} (${r.price})`;
      return {
        kicker: '02 · REELS & SOCIAL PREVIEW SNIPPET',
        title: 'Reel Section',
        tag: '9:16 Shoppable Video',
        summary: 'Lightweight 9:16 shoppable video strips with tap-to-sound toggle and instant quick-add directly inside Liquid.',
        jumpHref: '#sh-reels',
        jumpText: 'Inspect Live Reels →',
        reqText: 'Add Reel Section ↗',
        render: () => wrapPreviewStage('yourbrand.com/pages/watch-and-shop', `
          <div class="sh-sp-top">
            <div class="sh-sp-reel-head"><strong>Watch &amp; Shop</strong><span>Tap a reel to play · 4 shoppable clips</span></div>
            <div class="sh-sp-top-actions">
              <button type="button" class="sh-sp-sound" data-sp-reel-sound aria-pressed="false" aria-label="Toggle reel sound"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg><span>Muted</span></button>
              <span class="sh-sp-pill" data-sp-bag>Quick Bag: 0</span>
            </div>
          </div>
          <div class="sh-sp-grid4 sh-sp-reel-grid">
            ${reels.map((reel, idx) => `
              <article class="sh-sp-reel-card${idx === 0 ? ' is-active' : ''}" data-sku="${escapeHtml(reel.product)}">
                <div class="sh-sp-reel-media">
                  <video loop muted playsinline preload="metadata" class="sh-sp-reel-video" aria-label="${escapeHtml(reel.aria)}">
                    <source src="${escapeHtml(reel.src)}" type="video/mp4">
                  </video>
                  <span class="sh-sp-reel-scrim" aria-hidden="true"></span>
                  <span class="sh-sp-reel-progress" aria-hidden="true"><i></i></span>
                  <span class="sh-sp-reel-live" aria-hidden="true">${idx === 0 ? '● Live' : '▶ Play'}</span>
                  <span class="sh-sp-reel-views" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>${escapeHtml(reel.views)}</span>
                  <span class="sh-sp-reel-play" aria-hidden="true"><svg viewBox="0 0 24 24"><polygon points="8 5 19 12 8 19 8 5"/></svg></span>
                  <span class="sh-sp-reel-caption" aria-hidden="true">${escapeHtml(reel.caption)}</span>
                  <button type="button" class="sh-sp-reel-hit" data-sp-reel="${escapeHtml(statusFor(reel))}" aria-pressed="${idx === 0 ? 'true' : 'false'}" aria-label="Play ${escapeHtml(reel.title)} reel"></button>
                </div>
                <div class="sh-sp-reel-prod">
                  <span class="sh-sp-reel-thumb" style="--tint:${reel.tint}" aria-hidden="true"><svg viewBox="0 0 24 24">${reel.icon}</svg></span>
                  <span class="sh-sp-reel-info"><strong>${escapeHtml(reel.product)}</strong><span>${escapeHtml(reel.price)} <s>${escapeHtml(reel.compare)}</s></span></span>
                  <button type="button" class="sh-sp-reel-add" data-sp-add-bag data-sp-sku="${escapeHtml(reel.product)}" aria-label="Quick add ${escapeHtml(reel.product)}">+</button>
                </div>
              </article>
            `).join('')}
          </div>
          <div class="sh-sp-bar"><span data-sp-reel-status>Now playing: ${escapeHtml(statusFor(reels[0]))}</span><button type="button" class="sh-sp-action" data-sp-add-bag data-sp-sku="${escapeHtml(reels[0].product)}">+ Quick Add</button></div>
        `,
        floatingBadge('bs-dev-code', '.35s', '<rect x="3" y="5" width="14" height="14" rx="3"/><path d="m17 10 4-2v8l-4-2Z"/>', 'CDN Lazy MP4', 'Zero third-party bloat')
        + floatingBadge('bs-dev-mobile', '.5s', '<path d="M5 12h14M12 5l7 7-7 7"/>', '1-Tap Product Tag', 'Slides cart drawer open')
        + floatingBadge('bs-dev-ready-card', '.65s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', '95+ Lighthouse', 'Intersection pause built in')),
        mount: (host) => {
          host.querySelectorAll('.sh-sp-reel-card').forEach((card) => {
            const video = card.querySelector('.sh-sp-reel-video');
            const bar = card.querySelector('.sh-sp-reel-progress i');
            if (!video || !bar) return;
            video.addEventListener('timeupdate', () => {
              if (video.duration) bar.style.transform = `scaleX(${(video.currentTime / video.duration).toFixed(3)})`;
            });
            video.addEventListener('play', () => card.classList.add('is-playing'));
            video.addEventListener('pause', () => card.classList.remove('is-playing'));
          });
        }
      };
    })(),
    instafeed: (() => {
      const originalPosts = [
        {
          src: 'data:image/webp;base64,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',
          alt: 'Amose Himalayan Shilajit Gummies Instagram post',
          pos: '50% 50%',
          badge: '01',
          tag: 'Amose · ₹699',
          status: '@amose · Himalayan Shilajit Gummies 60ct (Tagged ₹699)'
        },
        {
          src: 'data:image/webp;base64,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',
          alt: 'Poshtik freshly ground Lal Mirch Instagram post',
          pos: '50% 45%',
          badge: '02',
          tag: 'Poshtik · ₹249',
          status: '@poshtik.in · Freshly Ground Lal Mirch (Tagged ₹249)'
        },
        {
          src: 'data:image/webp;base64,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',
          alt: 'Shoparo 999 Silver Foil Hanuman Chalisa Instagram post',
          pos: '50% 50%',
          badge: '03',
          tag: 'Shoparo · ₹499',
          status: '@shoparo.live · 999 Silver Foil Hanuman Chalisa (Tagged ₹499)'
        },
        {
          src: 'data:image/webp;base64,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',
          alt: 'Unique Sport Performance Polo Instagram post',
          pos: '50% 48%',
          badge: '04',
          tag: 'Unique · ₹799',
          status: '@uniquesport.in · Performance Polo (Tagged ₹799)'
        }
      ];
      return {
        kicker: '03 · REELS & SOCIAL PREVIEW SNIPPET',
        title: 'Instafeed',
        tag: 'Synced Product Tags',
        summary: 'Live auto-synced Instagram storefront grid tagging featured SKUs without slow external widget scripts.',
        jumpHref: '#sh-reels',
        jumpText: 'See Shoppable Reels →',
        reqText: 'Add Synced Instafeed ↗',
        render: () => wrapPreviewStage('yourbrand.com · @blueslag.store', `
          <div class="sh-sp-top"><strong>@blueslag.store · Shop the Look</strong><span class="sh-sp-pill" data-sp-bag>Quick Bag: 0</span></div>
          <div class="sh-sp-insta-grid" role="group" aria-label="Select original Instafeed post">
            ${originalPosts.map((post, idx) => `
              <button type="button" class="sh-sp-insta-card${idx === 0 ? ' is-active' : ''}" data-sp-insta="${escapeHtml(post.status)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
                <img src="${post.src}" alt="${escapeHtml(post.alt)}" style="object-position:${post.pos}" decoding="async">
                <span class="sh-sp-insta-pin">${escapeHtml(post.badge)}</span>
                <span class="sh-sp-insta-tag">${escapeHtml(post.tag)}</span>
              </button>
            `).join('')}
          </div>
          <div class="sh-sp-bar"><span data-sp-insta-status>${escapeHtml(originalPosts[0].status)}</span><button type="button" class="sh-sp-action" data-sp-add-bag>+ Shop SKU</button></div>
        `,
        floatingBadge('bs-dev-code', '.35s', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>', 'Graph Sync', 'Auto-refreshes posts')
        + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Zero Heavy JS', 'Native Liquid srcset grid'))
      };
    })(),
    banners: {
      kicker: '04 · STOREFRONT GRAPHICS PREVIEW SNIPPET',
      title: 'Hero Banner & Other Graphics',
      tag: 'Desktop + Mobile Art',
      summary: 'Art-directed widescreen desktop banners paired with crisp dedicated mobile crops and promotional bars.',
      jumpHref: '#sh-hero',
      jumpText: 'Preview Storefront Hero →',
      reqText: 'Add Hero Banners ↗',
      render: () => wrapPreviewStage('poshtik.in · Custom Hero Graphics', `
        <div class="sh-sp-top"><strong>Dual Art Direction</strong>
          <div class="sh-sp-chips"><button type="button" class="sh-sp-chip" data-sp-crop="Desktop 2.7:1 · Poshtik Gurgaon Widescreen Hero" aria-pressed="true">Desktop</button><button type="button" class="sh-sp-chip" data-sp-crop="Mobile 4:5 · Dedicated Thumb-Safe Center Crop" aria-pressed="false">Mobile</button></div>
        </div>
        <div class="sh-sp-banner-stage" data-sp-banner-stage>
          <div class="sh-sp-banner-frame">
            <img class="sh-sp-banner-img" src="https://www.poshtik.in/cdn/shop/files/YOUR_FOOD._YOUR_MIX._FRESHLY_MADE._3.webp?v=1788346965" srcset="https://www.poshtik.in/cdn/shop/files/YOUR_FOOD._YOUR_MIX._FRESHLY_MADE._3.webp?v=1788346965&amp;width=900 900w, https://www.poshtik.in/cdn/shop/files/YOUR_FOOD._YOUR_MIX._FRESHLY_MADE._3.webp?v=1788346965&amp;width=1200 1200w" sizes="(max-width: 600px) 360px, 520px" alt="Poshtik Gurgaon same-day delivery custom hero banner" loading="eager" decoding="async">
            <span class="sh-sp-banner-badge">Hero Graphic · Liquid</span>
          </div>
        </div>
        <div class="sh-sp-bar"><span data-sp-crop-status>Desktop 2.7:1 · Poshtik Gurgaon Widescreen Hero</span><span>LCP Priority</span></div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 15 5-5 4 4 3-3 6 4"/>', 'Picture Element', 'Separate mobile ratio')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Preloaded Hero', 'Sub-1.5s first paint'))
    },
    usps: {
      kicker: '05 · TRUST & MESSAGING PREVIEW SNIPPET',
      title: 'USPs & Icon Systems',
      tag: 'Inline SVG Icon System',
      summary: 'Announcement marquee and under-ATC trust row built from one inline SVG icon set: restyle line, duotone or solid in any brand colour with zero icon-font weight.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Inspect on PDP Lab →',
      reqText: 'Add Custom USP Bars ↗',
      render: uspDemo.render
    },
    pdp: {
      kicker: '06 · PRODUCT PAGE CRO PREVIEW SNIPPET',
      title: 'Product Page',
      tag: 'Variant Pricing Calculator',
      summary: 'Conversion-first PDP fold: gallery views, size × quantity × subscribe pricing with live savings and price per ml, stock urgency, pincode ETA and decisive add-to-cart / buy-now CTAs.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Open Full PDP Lab →',
      reqText: 'Upgrade Product Page ↗',
      render: pdpDemo.render,
      mount: pdpDemo.mount
    },
    upsell: {
      kicker: '07 · CART & AOV ENGINE PREVIEW SNIPPET',
      title: 'Upsell & Cross-Sell',
      tag: 'AJAX Slide Cart · Cart API',
      summary: 'One-click PDP routine upsells and a slide cart drawer with smart recommendations, synced live with free-shipping and free-gift progress milestones.',
      jumpHref: '#sh-checkout',
      jumpText: 'Try Upsell Drawer →',
      reqText: 'Add Slide Cart Upsells ↗',
      render: upsellDemo.render,
      mount: upsellDemo.mount
    },
    stories: {
      kicker: '08 · PRODUCT PAGE CRO PREVIEW SNIPPET',
      title: 'Product Page Stories',
      tag: 'Instagram-Style PDP Stories',
      summary: 'Tappable highlight stories directly on the PDP—fit, styling and close-up detail—with auto-advance, a shoppable product tag and add to cart without leaving the page.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Tap Live Stories →',
      reqText: 'Add PDP Stories ↗',
      render: storiesDemo.render,
      handle: storiesDemo.handle,
      mount: storiesDemo.mount
    },
    checkout: {
      kicker: '09 · CART & CHECKOUT PREVIEW SNIPPET',
      title: 'Advance Checkout',
      tag: 'UPI · COD · Express',
      summary: 'Express checkout orchestration prioritizing UPI/wallets, verified COD steps, and auto-applied coupon savings.',
      jumpHref: '#sh-checkout',
      jumpText: 'Preview Checkout Flow →',
      reqText: 'Add Advance Checkout ↗',
      render: () => wrapPreviewStage('checkout.yourbrand.com · Express', `
        <div class="sh-sp-top"><strong>Advance Checkout Flow</strong>
          <div class="sh-sp-chips" role="group" aria-label="Choose advance checkout screen">
            <button type="button" class="sh-sp-chip" data-sp-pay="Express UPI &amp; Wallets · Priority 1-Tap Instant Approval" data-sp-co-view="split" aria-pressed="true">Compare</button>
            <button type="button" class="sh-sp-chip" data-sp-pay="Step 01 · Prepaid UPI &amp; Wallet Priority (Zero Redirect)" data-sp-co-view="0" aria-pressed="false">UPI Express</button>
            <button type="button" class="sh-sp-chip" data-sp-pay="Step 02 · OTP-Verified COD with Auto RTO Risk Guard" data-sp-co-view="1" aria-pressed="false">OTP COD</button>
          </div>
        </div>
        <div class="sh-sp-co-stage" data-sp-co-stage data-co-view="split">
          <button type="button" class="sh-sp-co-screen is-active" data-sp-co-card="0" aria-label="Preview Express UPI checkout screen">
            <span class="sh-sp-co-screen-bar"><strong>01 · Express UPI</strong><span>1-Tap Flow</span></span>
            <span class="sh-sp-co-shot"><img src="https://cdn.shopify.com/s/files/1/0562/5525/0526/files/download_2da4d523-9a32-4364-be8f-28c4e10ec89a.webp?v=1796974435" alt="Advance Checkout Express UPI and wallet priority UI" loading="lazy" decoding="async"></span>
          </button>
          <button type="button" class="sh-sp-co-screen is-active" data-sp-co-card="1" aria-label="Preview OTP verified checkout screen">
            <span class="sh-sp-co-screen-bar"><strong>02 · OTP &amp; Offers</strong><span>RTO Guard</span></span>
            <span class="sh-sp-co-shot"><img src="https://cdn.shopify.com/s/files/1/0562/5525/0526/files/download_317dc465-77c8-4d3f-91bf-3a43efb081b4.webp?v=1796974444" alt="Advance Checkout OTP verification and order summary UI" loading="lazy" decoding="async"></span>
          </button>
        </div>
        <div class="sh-sp-bar"><span data-sp-pay-status>Express UPI &amp; Wallets · Priority 1-Tap Instant Approval</span><a class="sh-sp-action" href="#sh-checkout">Live Flow ↓</a></div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', 'Prepaid First UX', 'Lifts UPI share cleanly')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Lower RTO Risk', 'OTP & pincode verification'))
    },
    offers: {
      kicker: '10 · MERCHANDISING PREVIEW SNIPPET',
      title: 'Offers & Tiered Deals',
      tag: 'Offer Slider · Shopify Functions',
      summary: 'Swipeable offer slider with quantity breaks, BOGO rules and auto-added gifts, showing clear per-bottle pricing and savings for every pack.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Test Live Offers →',
      reqText: 'Add Tiered Offers ↗',
      render: offersDemo.render,
      mount: offersDemo.mount,
    },
    pincode: {
      kicker: '11 · DELIVERY TRUST PREVIEW SNIPPET',
      title: 'Pincode Validator',
      tag: 'Live EDD & COD Check',
      summary: 'Validate a six-digit pincode and return configured serviceability, dispatch timing, delivery ETA and COD context before Add to Cart.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Enter Pincode in Lab →',
      reqText: 'Add Pincode Validator ↗',
      render: () => wrapPreviewStage('yourbrand.com/products · Delivery Check', `
        <div class="sh-sp-top"><strong>Check delivery availability</strong><span class="sh-sp-pill">Above Add to Cart</span></div>
        <div class="sh-sp-pin">
          <div class="sh-sp-pin-form">
            <input class="sh-sp-pin-input" data-sp-pin-input inputmode="numeric" maxlength="6" autocomplete="postal-code" aria-label="Enter six-digit pincode" value="400001" placeholder="Enter 6-digit pincode">
            <button type="button" class="sh-sp-pin-check" data-sp-pin-check>Check</button>
          </div>
          <div class="sh-sp-pin-samples" aria-label="Try a sample pincode">
            <button type="button" class="sh-sp-pin-sample" data-sp-pin-sample="400001">Mumbai · 400001</button>
            <button type="button" class="sh-sp-pin-sample" data-sp-pin-sample="110001">Delhi · 110001</button>
            <button type="button" class="sh-sp-pin-sample" data-sp-pin-sample="560001">Bengaluru · 560001</button>
          </div>
          <section class="sh-sp-pin-result" data-sp-pin-result aria-live="polite">
            <div class="sh-sp-pin-result-head"><span class="sh-sp-pin-result-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 12 3 3 7-7"/><circle cx="12" cy="12" r="9"/></svg></span><span><strong data-sp-pin-status>Delivery available</strong><small>Serving <span data-sp-pin-place>Mumbai · 400001</span></small></span><span class="sh-sp-pin-demo">Sample response</span></div>
            <div class="sh-sp-pin-timeline">
              <div class="sh-sp-pin-step"><span>Order</span><strong>Placed today</strong></div>
              <div class="sh-sp-pin-step"><span>Dispatch</span><strong data-sp-pin-dispatch>Within 24 hours</strong></div>
              <div class="sh-sp-pin-step"><span>Estimated delivery</span><strong data-sp-pin-eta>2–3 business days</strong></div>
            </div>
            <div class="sh-sp-pin-trust"><span data-sp-pin-cod>✓ COD available</span><span>✓ Tracking updates</span><span>Shipping fee at checkout</span></div>
          </section>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/>', 'Instant Zone Match', 'Courier API / CSV lookup')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Delivery Clarity', 'ETA and payment context'))
    },
    content: {
      kicker: '12 · PRODUCT MERCHANDISING SNIPPET',
      title: 'Optimized Product Content',
      tag: 'Metafields · Metaobjects',
      summary: 'Key-benefit blocks, ingredient breakdowns, spec accordions & FAQ tabs rendered from product metafields — unique content per SKU from one template, with schema markup in sync.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'View PDP Accordions →',
      reqText: 'Optimize PDP Content ↗',
      render: contentDemo.render,
      mount: contentDemo.mount
    },
    welcome: {
      kicker: '13 · ACQUISITION OFFER SNIPPET',
      title: 'Welcome Offer',
      tag: '1-Click Auto Apply',
      summary: 'A restrained first-visit teaser that reveals clear offer terms, supports code copy or one-click apply, and remembers dismissal.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Apply in PDP Lab →',
      reqText: 'Add Welcome Offer Flow ↗',
      render: () => wrapPreviewStage('yourbrand.com · First-Order Teaser', `
        <div class="sh-sp-welcome">
          <div class="sh-sp-welcome-bar"><span>New here? A first-order welcome offer is available.</span><button type="button" data-sp-welcome-toggle aria-expanded="true">Hide offer</button></div>
          <section class="sh-sp-welcome-card" data-sp-welcome-card>
            <div class="sh-sp-welcome-head"><span class="sh-sp-welcome-gift"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"/></svg></span><span><strong>Welcome to Your Brand</strong><small>Demo first-order offer</small></span><button type="button" class="sh-sp-welcome-dismiss" data-sp-welcome-dismiss aria-label="Dismiss welcome offer">×</button></div>
            <div class="sh-sp-welcome-offer"><span><h4>Save 10% on your first order</h4><p>Apply once to an eligible first purchase. Exclusions can be configured in Shopify.</p></span><span class="sh-sp-welcome-code"><span>Offer code</span><strong data-sp-welcome-code>WELCOME10</strong></span></div>
            <div class="sh-sp-welcome-actions"><button type="button" class="sh-sp-welcome-apply" data-sp-welcome-apply aria-pressed="false">Apply discount</button><button type="button" class="sh-sp-welcome-copy" data-sp-welcome-copy>Copy code</button></div>
            <div class="sh-sp-welcome-status" data-sp-welcome-status aria-live="polite">Ready to apply to the slide cart and checkout journey.</div>
            <div class="sh-sp-welcome-foot"><span>Offer terms apply</span><span>Dismissal remembered for the session</span></div>
          </section>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="m12 3 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z"/>', 'Non-Blocking Entry', 'Teaser bar, not a takeover')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Cart-Synced State', 'Copy or one-click apply'))
    },
    reviews: {
      kicker: '14 · SOCIAL PROOF PREVIEW SNIPPET',
      title: 'Reviews & Ratings',
      tag: 'Photo Proof · 4.9★',
      summary: 'Branded Judge.me / Loox / native review UI with a full rating breakdown, buyer-photo filters and verified-order context.',
      jumpHref: '#sh-builds',
      jumpText: 'See Partner Proof →',
      reqText: 'Style Reviews System ↗',
      render: () => wrapPreviewStage('yourbrand.com/products · Reviews', `
        <div class="sh-sp-top"><strong>Customer reviews</strong><span class="sh-sp-pill">Judge.me synced</span></div>
        <div class="sh-sp-reviews">
          <section class="sh-sp-reviews-summary" aria-label="Rating breakdown">
            <div class="sh-sp-reviews-score"><strong>4.9</strong><span><span class="sh-sp-reviews-stars" aria-label="4.9 out of 5 stars">★★★★★</span><small><span data-sp-rev-count>42 reviews with photos</span></small></span></div>
            <div class="sh-sp-reviews-breakdown">
              <div class="sh-sp-reviews-row"><span>5 ★</span><i><b style="width:92%"></b></i><em>92%</em></div>
              <div class="sh-sp-reviews-row"><span>4 ★</span><i><b style="width:6%"></b></i><em>6%</em></div>
              <div class="sh-sp-reviews-row"><span>3 ★</span><i><b style="width:2%"></b></i><em>2%</em></div>
              <div class="sh-sp-reviews-row"><span>2 ★</span><i><b style="width:0%"></b></i><em>0%</em></div>
              <div class="sh-sp-reviews-row"><span>1 ★</span><i><b style="width:0%"></b></i><em>0%</em></div>
            </div>
            <div class="sh-sp-reviews-filters" aria-label="Filter reviews">
              <button type="button" class="sh-sp-chip" data-sp-rev="Absorbs quickly and layers well under sunscreen without feeling sticky." data-sp-rev-count-value="225 reviews" data-sp-rev-has-media="false" aria-pressed="false">All</button>
              <button type="button" class="sh-sp-chip is-active" data-sp-rev="The texture feels light, and the pump makes it easy to use the same amount each morning." data-sp-rev-count-value="42 reviews with photos" data-sp-rev-has-media="true" aria-pressed="true">With photos</button>
              <button type="button" class="sh-sp-chip" data-sp-rev="I have finished one bottle and reordered because it fits neatly into my morning routine." data-sp-rev-count-value="61 repeat buyers" data-sp-rev-has-media="false" aria-pressed="false">Repeat buyers</button>
            </div>
          </section>
          <article class="sh-sp-review-card" aria-live="polite">
            <div class="sh-sp-review-head"><span class="sh-sp-review-avatar" aria-hidden="true">AS</span><span class="sh-sp-review-person"><strong>Ananya S.</strong><small>✓ Verified buyer</small></span><span class="sh-sp-review-date">12 Nov</span></div>
            <span class="sh-sp-review-rating" aria-label="5 out of 5 stars">★★★★★</span>
            <p class="sh-sp-review-copy" data-sp-rev-text>The texture feels light, and the pump makes it easy to use the same amount each morning.</p>
            <div class="sh-sp-review-media" data-sp-rev-media aria-label="Buyer photos">
              <span class="sh-sp-review-photo"><svg viewBox="0 0 90 66" aria-hidden="true"><rect width="90" height="66" fill="#e6ddd1"/><rect y="48" width="90" height="18" fill="#c7aa8b"/><circle cx="21" cy="22" r="13" fill="#f4eee6"/><rect x="50" y="17" width="18" height="36" rx="5" fill="#547362"/><rect x="55" y="11" width="8" height="8" rx="2" fill="#243c30"/><rect x="53" y="30" width="12" height="13" rx="2" fill="#f7f4e9"/></svg></span>
              <span class="sh-sp-review-photo"><svg viewBox="0 0 90 66" aria-hidden="true"><rect width="90" height="66" fill="#dce7e2"/><path d="M0 47h90v19H0z" fill="#a9bdb3"/><path d="M18 47c8-20 22-29 39-29 7 0 12 3 16 8-14 3-22 9-26 21Z" fill="#bd855f"/><rect x="34" y="13" width="18" height="38" rx="6" fill="#557664"/><rect x="39" y="7" width="8" height="8" rx="2" fill="#263d31"/></svg></span>
              <span class="sh-sp-review-photo"><svg viewBox="0 0 90 66" aria-hidden="true"><rect width="90" height="66" fill="#ece8dd"/><rect x="9" y="39" width="72" height="19" rx="3" fill="#cab9a1"/><circle cx="68" cy="20" r="10" fill="#c8d6c4"/><rect x="31" y="13" width="19" height="39" rx="6" fill="#4f705e"/><rect x="36" y="7" width="9" height="8" rx="2" fill="#253c30"/><path d="M15 39c3-12 8-18 14-20" fill="none" stroke="#6f936d" stroke-width="3" stroke-linecap="round"/></svg></span>
            </div>
            <div class="sh-sp-review-foot"><span>Hydra Sapphire Serum · 30 ml</span><span>Helpful · 18</span></div>
          </article>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', 'Theme-Native UI', 'Overrides generic app CSS')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Photo Tag Filters', 'Boosts buyer trust fast'))
    },
    sticky: {
      kicker: '15 · MOBILE CONVERSION PREVIEW SNIPPET',
      title: 'Sticky ATC Bar',
      tag: 'Always Reachable CTA',
      summary: 'Smart floating Add-to-Cart bar syncing active variant price, discount badge & slide-cart drawer trigger.',
      jumpHref: '#sh-pdp-lab',
      jumpText: 'Test Sticky ATC Live →',
      reqText: 'Add Sticky ATC Bar ↗',
      render: stickyDemo.render,
      handle: stickyDemo.handle,
      mount: stickyDemo.mount
    },
    more: {
      kicker: '16 · BESPOKE ARCHITECTURE SNIPPET',
      title: '+ Many More Functionalities',
      tag: 'Custom Scope Ready',
      summary: 'Purpose-built bundle, subscription, size-guide and B2B experiences—planned around your catalog, operations and Shopify stack.',
      jumpHref: '#sh-cta',
      jumpText: 'Discuss Custom Requirements →',
      reqText: 'Request Custom Feature ↗',
      render: () => wrapPreviewStage('yourbrand.com · Modular Extensions', `
        <div class="sh-sp-top"><strong>Custom Shopify modules</strong><span class="sh-sp-pill sh-sp-pill--dark">Native-first build</span></div>
        <div class="sh-sp-modules">
          <div class="sh-sp-module-tabs" role="group" aria-label="Inspect a custom Shopify module">
            <button type="button" class="sh-sp-module-tab is-active" data-sp-mod="Guide shoppers through a compatible multi-product set and add the finished bundle through Shopify Cart API." data-sp-mod-title-value="Build a 3-step routine" data-sp-mod-metric-value="2 of 3 products selected" data-sp-mod-steps-value="Cleanser|Serum|SPF 50" aria-pressed="true"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/></svg></span><span><strong>Bundle builder</strong><small>Cart API flow</small></span></button>
            <button type="button" class="sh-sp-module-tab" data-sp-mod="Place one-time and recurring purchase options together while keeping selling-plan terms clear before add to cart." data-sp-mod-title-value="Choose a purchase plan" data-sp-mod-metric-value="30-day delivery selected" data-sp-mod-steps-value="One-time|Subscribe|Manage plan" aria-pressed="false"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7h-9a4 4 0 0 0-4 4v1"/><path d="m17 4 3 3-3 3M4 17h9a4 4 0 0 0 4-4v-1"/><path d="m7 20-3-3 3-3"/></svg></span><span><strong>Subscriptions</strong><small>Selling plans</small></span></button>
            <button type="button" class="sh-sp-module-tab" data-sp-mod="Turn product measurements into a mobile-friendly fit guide with unit switching and product-specific metafields." data-sp-mod-title-value="Find the right fit" data-sp-mod-metric-value="Size M recommended" data-sp-mod-steps-value="Chest 38 in|Waist 32 in|Regular fit" aria-pressed="false"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v10H4z"/><path d="M8 7v4m4-4v2m4-2v4"/></svg></span><span><strong>Size guide</strong><small>Metafield driven</small></span></button>
            <button type="button" class="sh-sp-module-tab" data-sp-mod="Show company-specific catalogs, quantity tiers and tax-ready account details inside the approved wholesale journey." data-sp-mod-title-value="Company volume pricing" data-sp-mod-metric-value="Tier 2 price unlocked" data-sp-mod-steps-value="24 units|GST details|Approval terms" aria-pressed="false"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-5h6v5M9 10h.01M15 10h.01"/></svg></span><span><strong>B2B pricing</strong><small>Company accounts</small></span></button>
          </div>
          <section class="sh-sp-module-panel" aria-live="polite">
            <span class="sh-sp-module-eyebrow">Selected custom module</span>
            <h4 data-sp-mod-title>Build a 3-step routine</h4>
            <p data-sp-mod-status>Guide shoppers through a compatible multi-product set and add the finished bundle through Shopify Cart API.</p>
            <div class="sh-sp-module-flow" data-sp-mod-steps><span class="sh-sp-module-step">Cleanser</span><span class="sh-sp-module-step">Serum</span><span class="sh-sp-module-step">SPF 50</span></div>
            <div class="sh-sp-module-metric"><span>Live selection state</span><strong data-sp-mod-metric>2 of 3 products selected</strong></div>
          </section>
        </div>
      `,
      floatingBadge('bs-dev-code', '.35s', '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>', 'Lean Theme Layer', 'App-compatible architecture')
      + floatingBadge('bs-dev-ready-card', '.6s', '<circle cx="12" cy="12" r="9"/><path class="bs-dev-check" pathLength="1" d="m8 12 3 3 5-6"/>', 'Built to Your Brief', 'QA tested across mobile'))
    }
  };

  let activeCapCat = 'all';
  let activeFeatKey = 'uiux';
  let reelSoundOn = false;

  const stopSnippetVideos = () => {
    if (!prevCustom) return;
    prevCustom.querySelectorAll('.sh-sp-reel-video, .sh-sp-story-video').forEach((v) => {
      if (!v.paused && typeof v.pause === 'function') v.pause();
    });
  };

  const playSnippetVideo = (video, unmute = false) => {
    if (!video || typeof video.play !== 'function') return;
    video.muted = !unmute;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  const syncSnippetSoundBtn = (btn) => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(reelSoundOn));
    btn.innerHTML = reelSoundOn
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg><span>Sound On</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg><span>Muted</span>';
  };

  const replayStageAnimation = (stageHost) => {
    if (!stageHost) return;
    stageHost.classList.remove('bs-dev-pending', 'bs-dev-play');
    if (reduceMotion) return;
    void stageHost.offsetWidth;
    stageHost.classList.add('bs-dev-play');
  };

  const selectFeature = (key) => {
    const meta = featureMeta[key] || featureMeta.uiux;
    activeFeatKey = featureMeta[key] ? key : 'uiux';
    featButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.featKey === activeFeatKey)));
    placeFeatPanel(activeFeatKey, true);

    setText('#sh-prev-kicker', meta.kicker);
    setText('#sh-prev-title', meta.title);
    setText('#sh-prev-tag', meta.tag);
    setText('#sh-prev-summary', meta.summary);
    if (prevJump) {
      prevJump.href = meta.jumpHref;
      prevJump.textContent = meta.jumpText;
    }
    if (prevReq) {
      prevReq.textContent = meta.reqText;
      prevReq.dataset.service = 'Shopify Store Development';
    }

    stopSnippetVideos();
    reelSoundOn = false;

    if (activeFeatKey === 'uiux') {
      if (prevCustom) { prevCustom.hidden = true; prevCustom.innerHTML = ''; }
      if (prevDev) { prevDev.hidden = false; replayStageAnimation(prevDev); }
    } else if (prevCustom && typeof meta.render === 'function') {
      if (prevDev) prevDev.hidden = true;
      prevCustom.dataset.feat = activeFeatKey;
      prevCustom.innerHTML = meta.render();
      prevCustom.hidden = false;
      if (typeof meta.mount === 'function') meta.mount(prevCustom);
      replayStageAnimation(prevCustom);
      if (activeFeatKey === 'reels' && !reduceMotion) {
        playSnippetVideo(prevCustom.querySelector('.sh-sp-reel-card.is-active .sh-sp-reel-video'), false);
      }
    }
  };

  const pinPreviewProfiles = {
    '400001': { place: 'Mumbai · 400001', dispatch: 'Within 24 hours', eta: '2–3 business days', cod: '✓ COD available' },
    '110001': { place: 'Delhi · 110001', dispatch: 'Next business day', eta: '3–4 business days', cod: '✓ COD eligible' },
    '560001': { place: 'Bengaluru · 560001', dispatch: 'Within 24–48 hours', eta: '2–4 business days', cod: '✓ Prepaid & COD' }
  };

  const syncPincodePreview = (root, rawPin) => {
    if (!root) return;
    const pin = String(rawPin || '').replace(/\D/g, '').slice(0, 6);
    const result = root.querySelector('[data-sp-pin-result]');
    const status = root.querySelector('[data-sp-pin-status]');
    const place = root.querySelector('[data-sp-pin-place]');
    const dispatch = root.querySelector('[data-sp-pin-dispatch]');
    const eta = root.querySelector('[data-sp-pin-eta]');
    const cod = root.querySelector('[data-sp-pin-cod]');

    if (!/^\d{6}$/.test(pin)) {
      result?.classList.add('is-invalid');
      if (status) status.textContent = 'Enter a valid 6-digit pincode';
      if (place) place.textContent = 'Pincode required';
      if (dispatch) dispatch.textContent = 'Awaiting lookup';
      if (eta) eta.textContent = 'Awaiting lookup';
      if (cod) cod.textContent = 'Payment availability pending';
      return;
    }

    const profile = pinPreviewProfiles[pin] || {
      place: `Pincode · ${pin}`,
      dispatch: 'Returned by inventory rules',
      eta: 'Returned by courier API',
      cod: 'Payment eligibility from gateway'
    };
    result?.classList.remove('is-invalid');
    if (status) status.textContent = pinPreviewProfiles[pin] ? 'Delivery available' : 'Valid format · live lookup ready';
    if (place) place.textContent = profile.place;
    if (dispatch) dispatch.textContent = profile.dispatch;
    if (eta) eta.textContent = profile.eta;
    if (cod) cod.textContent = profile.cod;
  };

  const chipTextMap = [
    ['spInsta', '[data-sp-insta]', '[data-sp-insta-status]'],
    ['spCrop', '[data-sp-crop]', '[data-sp-crop-status]'],
    ['spPay', '[data-sp-pay]', '[data-sp-pay-status]'],
    ['spRev', '[data-sp-rev]', '[data-sp-rev-text]'],
    ['spMod', '[data-sp-mod]', '[data-sp-mod-status]']
  ];

  if (prevCustom) {
    prevCustom.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('button') : null;
      if (!target) return;

      if (target.dataset.upAct) {
        upsellDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.ofAct) {
        offersDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.pcAct) {
        contentDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.usAct) {
        uspDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.pdAct) {
        pdpDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.stAct) {
        storiesDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.saAct) {
        stickyDemo.handle(target, prevCustom);
        return;
      }
      if (target.dataset.spPinCheck !== undefined) {
        const input = prevCustom.querySelector('[data-sp-pin-input]');
        syncPincodePreview(prevCustom, input?.value);
        return;
      }
      if (target.dataset.spPinSample !== undefined) {
        const input = prevCustom.querySelector('[data-sp-pin-input]');
        if (input) input.value = target.dataset.spPinSample;
        syncPincodePreview(prevCustom, target.dataset.spPinSample);
        return;
      }

      for (const [key, sel, outSel] of chipTextMap) {
        if (target.dataset[key] === undefined) continue;
        prevCustom.querySelectorAll(sel).forEach((b) => {
          const isCur = b === target;
          b.setAttribute('aria-pressed', String(isCur));
          b.classList.toggle('is-active', isCur);
        });
        const out = prevCustom.querySelector(outSel);
        if (out) out.textContent = target.dataset[key];
        if (key === 'spRev') {
          const reviewCount = prevCustom.querySelector('[data-sp-rev-count]');
          const reviewMedia = prevCustom.querySelector('[data-sp-rev-media]');
          const revHasMedia = target.dataset.spRevHasMedia === 'true';
          if (reviewCount) reviewCount.textContent = target.dataset.spRevCountValue || '225 reviews';
          if (reviewMedia) reviewMedia.hidden = !revHasMedia;
        } else if (key === 'spMod') {
          const moduleTitle = prevCustom.querySelector('[data-sp-mod-title]');
          const moduleMetric = prevCustom.querySelector('[data-sp-mod-metric]');
          const moduleSteps = prevCustom.querySelector('[data-sp-mod-steps]');
          if (moduleTitle) moduleTitle.textContent = target.dataset.spModTitleValue || '';
          if (moduleMetric) moduleMetric.textContent = target.dataset.spModMetricValue || '';
          if (moduleSteps) {
            const labels = (target.dataset.spModStepsValue || '').split('|');
            moduleSteps.querySelectorAll('.sh-sp-module-step').forEach((step, index) => {
              step.textContent = labels[index] || '';
            });
          }
        } else if (key === 'spCrop') {
          const stage = prevCustom.querySelector('[data-sp-banner-stage]');
          if (stage) stage.classList.toggle('is-mobile', target.textContent.trim() === 'Mobile');
        } else if (key === 'spPay') {
          const coStage = prevCustom.querySelector('[data-sp-co-stage]');
          const coView = target.dataset.spCoView || 'split';
          if (coStage) coStage.dataset.coView = coView;
          prevCustom.querySelectorAll('[data-sp-co-card]').forEach((card) => {
            const idx = card.dataset.spCoCard;
            card.classList.toggle('is-active', coView === 'split' || coView === idx);
            card.hidden = coView !== 'split' && coView !== idx;
          });
        }
        return;
      }

      if (target.dataset.spCoCard !== undefined) {
        const coStage = prevCustom.querySelector('[data-sp-co-stage]');
        const curView = coStage?.dataset.coView || 'split';
        const nextView = curView === target.dataset.spCoCard ? 'split' : target.dataset.spCoCard;
        prevCustom.querySelector(`[data-sp-co-view="${nextView}"]`)?.click();
      } else if (target.hasAttribute('data-sp-reel-sound')) {
        reelSoundOn = !reelSoundOn;
        syncSnippetSoundBtn(target);
        prevCustom.querySelectorAll('.sh-sp-reel-video').forEach((v) => { v.muted = !reelSoundOn; });
        const activeVid = prevCustom.querySelector('.sh-sp-reel-card.is-active .sh-sp-reel-video');
        playSnippetVideo(activeVid, reelSoundOn);
      } else if (target.dataset.spReel) {
        const curCard = target.closest('.sh-sp-reel-card');
        const curVid = curCard?.querySelector('.sh-sp-reel-video');
        // Tapping the reel that is already active toggles play / pause.
        if (curCard?.classList.contains('is-active') && curVid) {
          const badge = curCard.querySelector('.sh-sp-reel-live');
          if (curVid.paused) { playSnippetVideo(curVid, reelSoundOn); if (badge) badge.textContent = '● Live'; }
          else { curVid.pause(); if (badge) badge.textContent = '❚❚ Paused'; }
          return;
        }
        prevCustom.querySelectorAll('.sh-sp-reel-card').forEach((c) => {
          const isCur = c === curCard;
          c.classList.toggle('is-active', isCur);
          c.querySelector('[data-sp-reel]')?.setAttribute('aria-pressed', String(isCur));
          const liveBadge = c.querySelector('.sh-sp-reel-live');
          if (liveBadge) liveBadge.textContent = isCur ? '● Live' : '▶ Play';
          const vid = c.querySelector('.sh-sp-reel-video');
          if (isCur) playSnippetVideo(vid, reelSoundOn);
          else if (vid && !vid.paused && typeof vid.pause === 'function') vid.pause();
        });
        const st = prevCustom.querySelector('[data-sp-reel-status]');
        if (st) st.textContent = `Now playing: ${target.dataset.spReel}`;
        const barAdd = prevCustom.querySelector('.sh-sp-bar [data-sp-add-bag]');
        if (barAdd && curCard?.dataset.sku) barAdd.dataset.spSku = curCard.dataset.sku;
      } else if (target.hasAttribute('data-sp-add-bag')) {
        const cur = Number(prevCustom.dataset.spBagCount || 0) + 1;
        prevCustom.dataset.spBagCount = String(cur);
        const bag = prevCustom.querySelector('[data-sp-bag]');
        if (bag) bag.textContent = `Quick Bag: ${cur}`;
        const sku = target.dataset.spSku;
        const reelStatus = sku ? prevCustom.querySelector('[data-sp-reel-status]') : null;
        if (reelStatus) reelStatus.textContent = `Added ${sku} · slide cart opens with ${cur} item${cur === 1 ? '' : 's'}`;
        if (target.classList.contains('sh-sp-reel-add')) {
          target.textContent = '✓';
          target.classList.add('is-added');
          setTimeout(() => { target.textContent = '+'; target.classList.remove('is-added'); }, 1200);
        }
      } else if (target.dataset.spWelcomeApply !== undefined) {
        const card = prevCustom.querySelector('[data-sp-welcome-card]');
        const status = prevCustom.querySelector('[data-sp-welcome-status]');
        target.setAttribute('aria-pressed', 'true');
        target.textContent = '✓ WELCOME10 Applied';
        card?.classList.add('is-applied');
        if (status) status.textContent = 'Offer applied to this demo cart; checkout will carry WELCOME10 forward.';
      } else if (target.dataset.spWelcomeCopy !== undefined) {
        const status = prevCustom.querySelector('[data-sp-welcome-status]');
        target.textContent = '✓ Copied';
        if (status) status.textContent = 'WELCOME10 copied. The shopper can paste it during checkout.';
      } else if (target.dataset.spWelcomeToggle !== undefined) {
        const card = prevCustom.querySelector('[data-sp-welcome-card]');
        const expanded = card?.hidden === true;
        if (card) card.hidden = !expanded;
        target.setAttribute('aria-expanded', String(expanded));
        target.textContent = expanded ? 'Hide offer' : 'View offer';
      } else if (target.dataset.spWelcomeDismiss !== undefined) {
        const card = prevCustom.querySelector('[data-sp-welcome-card]');
        const toggle = prevCustom.querySelector('[data-sp-welcome-toggle]');
        if (card) card.hidden = true;
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.textContent = 'View offer';
        }
      }
    });

    prevCustom.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && prevCustom.querySelector('.sh-up-scene.is-open')) {
        event.preventDefault();
        prevCustom.querySelector('.sh-up-x')?.click();
      }
    });

    prevCustom.addEventListener('pointerover', (event) => {
      const card = event.target instanceof Element ? event.target.closest('.sh-sp-reel-card') : null;
      if (!card || (event.relatedTarget instanceof Element && card.contains(event.relatedTarget))) return;
      if (reduceMotion) return;
      const hoveredVid = card.querySelector('.sh-sp-reel-video');
      prevCustom.querySelectorAll('.sh-sp-reel-video').forEach((v) => {
        if (v !== hoveredVid && !v.paused && typeof v.pause === 'function') v.pause();
      });
      playSnippetVideo(hoveredVid, reelSoundOn);
    });

    prevCustom.addEventListener('pointerout', (event) => {
      const card = event.target instanceof Element ? event.target.closest('.sh-sp-reel-card') : null;
      if (!card || (event.relatedTarget instanceof Element && card.contains(event.relatedTarget))) return;
      const vid = card.querySelector('.sh-sp-reel-video');
      if (vid && !card.classList.contains('is-active') && !vid.paused && typeof vid.pause === 'function') vid.pause();
      if (!reduceMotion && !(event.relatedTarget instanceof Element && event.relatedTarget.closest('.sh-sp-reel-card'))) {
        playSnippetVideo(prevCustom.querySelector('.sh-sp-reel-card.is-active .sh-sp-reel-video'), reelSoundOn);
      }
    });
  }

  featButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.featKey;
      if (isFeatAccordion() && key === activeFeatKey && featPanelOpen) {
        stopSnippetVideos();
        placeFeatPanel(key, false);
        btn.setAttribute('aria-pressed', 'false');
        return;
      }
      selectFeature(key);
      if (!isFeatAccordion()) return;
      requestAnimationFrame(() => {
        const top = btn.getBoundingClientRect().top;
        if (top < 90 || top > window.innerHeight * 0.55) {
          window.scrollTo({ top: window.scrollY + top - 100, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      });
    });
    btn.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const visibleBtns = featButtons.filter((b) => !b.closest('.sh-feat-item')?.hidden);
      const idx = visibleBtns.indexOf(btn);
      if (idx === -1) return;
      event.preventDefault();
      const nextIdx = event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? visibleBtns.length - 1
          : (idx + (event.key === 'ArrowDown' ? 1 : -1) + visibleBtns.length) % visibleBtns.length;
      visibleBtns[nextIdx].focus();
      visibleBtns[nextIdx].click();
    });
  });

  placeFeatPanel(activeFeatKey, true);
  const onFeatMqChange = () => {
    if (!isFeatAccordion() && !featPanelOpen) {
      // Leaving mobile with everything collapsed: show the active feature again on desktop.
      selectFeature(activeFeatKey);
      return;
    }
    placeFeatPanel(activeFeatKey, isFeatAccordion() ? featPanelOpen : true);
  };
  if (featMq.addEventListener) featMq.addEventListener('change', onFeatMqChange);
  else if (featMq.addListener) featMq.addListener(onFeatMqChange);
  if (prevDev && !reduceMotion) replayStageAnimation(prevDev);

  if (prevCanvas && !reduceMotion && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tiltFrame = 0;
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    const renderTilt = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      prevCanvas.style.setProperty('--rx', `${-cy * 4}deg`);
      prevCanvas.style.setProperty('--ry', `${cx * 5}deg`);
      prevCanvas.style.setProperty('--mx', `${50 + cx * 24}%`);
      prevCanvas.style.setProperty('--my', `${50 + cy * 24}%`);
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004) tiltFrame = requestAnimationFrame(renderTilt);
      else tiltFrame = 0;
    };
    const kickTilt = () => { if (!tiltFrame) tiltFrame = requestAnimationFrame(renderTilt); };
    prevCanvas.addEventListener('pointermove', (event) => {
      const rect = prevCanvas.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      kickTilt();
    });
    prevCanvas.addEventListener('pointerleave', () => { tx = 0; ty = 0; kickTilt(); });
  }

  const syncCaps = () => {
    const q = (capSearch ? capSearch.value : '').trim().toLowerCase();
    let visibleCount = 0;
    let activeStillVisible = false;
    let firstVisibleKey = null;
    featItems.forEach((item) => {
      const btn = item.querySelector('.sh-feat-btn');
      const key = btn ? btn.dataset.featKey : '';
      const catMatch = activeCapCat === 'all' || item.dataset.capCat === activeCapCat;
      const keyMatch = !q || (item.dataset.capKeys || '').includes(q) || item.textContent.toLowerCase().includes(q);
      item.hidden = !(catMatch && keyMatch);
      if (!item.hidden) {
        visibleCount += 1;
        if (!firstVisibleKey) firstVisibleKey = key;
        if (key === activeFeatKey) activeStillVisible = true;
      }
    });
    if (featEmpty) featEmpty.hidden = visibleCount > 0;
    if (capResults) {
      capResults.textContent = visibleCount === 0 ? 'No capabilities match your search.' : `Showing ${visibleCount} ${visibleCount === 1 ? 'capability' : 'capabilities'}.`;
    }
    if (!activeStillVisible && firstVisibleKey) selectFeature(firstVisibleKey);
  };
  capBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCapCat = btn.dataset.capFilter;
      capBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncCaps();
    });
  });
  if (capSearch) capSearch.addEventListener('input', syncCaps);

  // 4. Advance Checkout, Upsell, BOGO & Welcome Offer Engine (#sh-checkout)
  let coQty = 1;
  let upsellAdded = false;
  let coWelcome = false;
  let checkoutMethod = 'Express UPI (Extra 5% Off)';
  const coUnitPrice = 799;
  const coComparePrice = 999;
  const upsellPrice = 349;
  const upsellCompare = 499;

  const focusBtns = [...document.querySelectorAll('[data-co-focus]')];
  const focusZones = [...document.querySelectorAll('[data-co-zone]')];
  const setCheckoutFocus = (zoneKey) => {
    focusBtns.forEach((b) => {
      const active = b.dataset.coFocus === zoneKey;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    focusZones.forEach((z) => {
      z.classList.toggle('is-focused', z.dataset.coZone === zoneKey);
    });
  };
  focusBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCheckoutFocus(btn.dataset.coFocus || 'shipping'));
  });

  const syncCheckoutState = () => {
    const qtyEl = document.getElementById('sh-qty-val');
    if (qtyEl) qtyEl.textContent = String(coQty);

    const bogoActive = coQty >= 2;
    const itemGross = coUnitPrice * coQty;
    const bundleDisc = bogoActive ? Math.round(itemGross * 0.15) : 0;
    const lineEl = document.getElementById('sh-line-price');
    if (lineEl) lineEl.textContent = `₹${(itemGross - bundleDisc).toLocaleString('en-IN')}`;

    const bogoMsg = document.getElementById('sh-bogo-msg');
    const bogoBtn = document.getElementById('sh-bogo-btn');
    if (bogoMsg) {
      bogoMsg.classList.toggle('is-done', bogoActive);
      bogoMsg.textContent = bogoActive
        ? `✓ Multi-Pack 15% Rule Applied (−₹${bundleDisc.toLocaleString('en-IN')})`
        : 'Bundle rule: Add 2+ jars for extra 15% off';
    }
    if (bogoBtn) {
      bogoBtn.setAttribute('aria-pressed', String(bogoActive));
      bogoBtn.textContent = bogoActive ? '✓ 2+ Pack Active' : '+ Make it 2 (15% Off)';
    }

    const welcomeBtn = document.getElementById('sh-co-welcome');
    if (welcomeBtn) {
      welcomeBtn.setAttribute('aria-pressed', String(coWelcome));
      welcomeBtn.textContent = coWelcome ? '✓ WELCOME10 (−10%)' : 'Apply WELCOME10';
    }

    const upsellBtn = document.getElementById('sh-upsell-toggle');
    if (upsellBtn) {
      upsellBtn.setAttribute('aria-pressed', String(upsellAdded));
      upsellBtn.textContent = upsellAdded ? '✓ Added (₹349)' : '+ Add ₹349';
    }

    const subtotal = itemGross + (upsellAdded ? upsellPrice : 0);
    const afterBundle = subtotal - bundleDisc;
    const welcomeDisc = coWelcome ? Math.round(afterBundle * 0.1) : 0;
    const promoSavings = bundleDisc + welcomeDisc;
    const afterPromos = afterBundle - welcomeDisc;
    const isUpi = checkoutMethod.startsWith('Express UPI');
    const upiDisc = isUpi ? Math.round(afterPromos * 0.05) : 0;
    const payable = afterPromos - upiDisc;

    const compareMrp = coComparePrice * coQty + (upsellAdded ? upsellCompare : 0);
    const totalSavings = (compareMrp - subtotal) + promoSavings + upiDisc;

    const itemCount = coQty + (upsellAdded ? 1 : 0);
    setText('#sh-cart-badge', `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'}`);
    setText('#sh-savings-pill', `Saving ₹${totalSavings.toLocaleString('en-IN')}`);
    setText('#sh-cart-item-name', `${coQty}× Forma Peach Gummies${upsellAdded ? ' + Trial Mini' : ''}`);
    setText('#sh-cart-sub', `₹${subtotal.toLocaleString('en-IN')}`);
    setText('#sh-cart-disc', `−₹${promoSavings.toLocaleString('en-IN')}`);

    const upiRow = document.getElementById('sh-upi-row');
    if (upiRow) upiRow.hidden = !isUpi;
    setText('#sh-cart-upi', `−₹${upiDisc.toLocaleString('en-IN')}`);
    setText('#sh-cart-total', `₹${payable.toLocaleString('en-IN')}`);

    const liftPct = Math.round(((subtotal - coUnitPrice) / coUnitPrice) * 100);
    setText('#sh-aov-lift', liftPct > 0 ? `+${liftPct}% AOV Boost` : 'Base Order');

    const giftThreshold = 1100;
    const pct = Math.min(100, Math.round((subtotal / giftThreshold) * 100));
    const bar = document.getElementById('sh-ship-bar');
    if (bar && bar.style) bar.style.width = `${pct}%`;
    const giftUnlocked = subtotal >= giftThreshold;
    const tierGift = document.getElementById('sh-tier-gift');
    if (tierGift) {
      tierGift.classList.toggle('is-unlocked', giftUnlocked);
      tierGift.textContent = giftUnlocked ? '✓ Free Gift Unlocked' : '₹1,100 Free Mini Gift';
    }
    setText(
      '#sh-ship-msg',
      giftUnlocked
        ? '🎉 Both Free Express Shipping & Free Gift unlocked!'
        : `Free Shipping unlocked! Add ₹${(giftThreshold - subtotal).toLocaleString('en-IN')} more for Free Gift.`
    );

    const noteEl = document.getElementById('sh-method-note');
    if (noteEl) {
      if (isUpi) {
        noteEl.textContent = '⚡ Prepaid Express UPI selected: extra 5% instant savings applied to reduce COD RTO.';
      } else if (checkoutMethod.startsWith('COD')) {
        noteEl.textContent = '🛡️ Verified COD active: 1-tap OTP phone check filters high-risk orders cleanly.';
      } else {
        noteEl.textContent = '💳 Card & Wallets active: 0% convenience fee & fast tokenized Shopify Checkout.';
      }
    }

    const modeShort = isUpi ? 'Express UPI' : checkoutMethod.split(' ')[0];
    setText('#sh-co-submit', `Complete ${modeShort} Checkout (₹${payable.toLocaleString('en-IN')}) →`);
  };

  const qtyDec = document.getElementById('sh-qty-dec');
  const qtyInc = document.getElementById('sh-qty-inc');
  if (qtyDec) qtyDec.addEventListener('click', () => { coQty = Math.max(1, coQty - 1); syncCheckoutState(); setCheckoutFocus('offers'); });
  if (qtyInc) qtyInc.addEventListener('click', () => { coQty = Math.min(6, coQty + 1); syncCheckoutState(); setCheckoutFocus('offers'); });

  const bogoBtn = document.getElementById('sh-bogo-btn');
  if (bogoBtn) bogoBtn.addEventListener('click', () => { coQty = coQty >= 2 ? 1 : 2; syncCheckoutState(); setCheckoutFocus('offers'); });

  const welcomeCoBtn = document.getElementById('sh-co-welcome');
  if (welcomeCoBtn) welcomeCoBtn.addEventListener('click', () => { coWelcome = !coWelcome; syncCheckoutState(); setCheckoutFocus('offers'); });

  const upsellBtn = document.getElementById('sh-upsell-toggle');
  if (upsellBtn) upsellBtn.addEventListener('click', () => { upsellAdded = !upsellAdded; syncCheckoutState(); setCheckoutFocus('shipping'); });

  const coMethods = [...document.querySelectorAll('[data-co-method]')];
  coMethods.forEach((m) => {
    m.addEventListener('click', () => {
      coMethods.forEach((b) => b.setAttribute('aria-pressed', String(b === m)));
      checkoutMethod = m.dataset.coMethod || checkoutMethod;
      syncCheckoutState();
      setCheckoutFocus('checkout');
    });
  });

  const coSubmit = document.getElementById('sh-co-submit');
  if (coSubmit) {
    coSubmit.addEventListener('click', () => {
      const msg = document.getElementById('sh-co-status');
      const totalTxt = document.getElementById('sh-cart-total')?.textContent || '₹759';
      const savTxt = document.getElementById('sh-savings-pill')?.textContent || '';
      if (msg) {
        msg.textContent = `✓ ${checkoutMethod.split(' (')[0]} order flow verified (${totalTxt} · ${savTxt}) — ready for live Shopify Plus.`;
        msg.hidden = false;
      }
      setCheckoutFocus('checkout');
    });
  }
  syncCheckoutState();

  // 5. Shoppable Reels Scroll Showcase, Mobile Carousel & Hover / Focus / Tap Playback
  const labStage = document.getElementById('sh-lab-stage');
  const labCards = [...document.querySelectorAll('#sh-lab-stage .sh-creative-card')];
  const labDots = [...document.querySelectorAll('#sh-lab-dots [data-lab-dot]')];
  const labCount = document.getElementById('sh-lab-slide-count');
  const labPrev = document.getElementById('sh-lab-prev');
  const labNext = document.getElementById('sh-lab-next');
  let labSlideIdx = 0;

  const updateLabSpread = () => {
    if (!labStage) return;
    if (reduceMotion || (window.innerWidth || 1440) <= 800) {
      labStage.style.setProperty('--lab-spread', '1');
      return;
    }
    const rect = labStage.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const raw = (vh * 0.98 - rect.top) / Math.max(1, vh * 0.54);
    const p = Math.min(1, Math.max(0, raw));
    const eased = 1 - Math.pow(1 - p, 3);
    labStage.style.setProperty('--lab-spread', eased.toFixed(3));
  };

  if (labStage) {
    let labScrollRaf = 0;
    window.addEventListener('scroll', () => {
      if (!labScrollRaf) {
        labScrollRaf = requestAnimationFrame(() => {
          updateLabSpread();
          labScrollRaf = 0;
        });
      }
    }, { passive: true });
    window.addEventListener('resize', updateLabSpread, { passive: true });
    updateLabSpread();
  }

  const syncLabDots = (idx) => {
    labSlideIdx = Math.min(Math.max(0, idx), Math.max(0, labCards.length - 1));
    labDots.forEach((dot, i) => {
      if (i === labSlideIdx) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (labCount) {
      labCount.textContent = `${String(labSlideIdx + 1).padStart(2, '0')} / ${String(labCards.length || 8).padStart(2, '0')}`;
    }
  };

  const scrollLabToCard = (idx) => {
    const targetIdx = Math.min(Math.max(0, idx), Math.max(0, labCards.length - 1));
    const card = labCards[targetIdx];
    if (labStage && card) {
      const left = Math.max(0, card.offsetLeft - (labStage.clientWidth - card.offsetWidth) / 2);
      if (typeof labStage.scrollTo === 'function') {
        labStage.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        labStage.scrollLeft = left;
      }
    }
    syncLabDots(targetIdx);
  };

  if (labPrev) labPrev.addEventListener('click', () => scrollLabToCard(labSlideIdx - 1));
  if (labNext) labNext.addEventListener('click', () => scrollLabToCard(labSlideIdx + 1));
  labDots.forEach((dot) => dot.addEventListener('click', () => scrollLabToCard(Number(dot.dataset.labDot))));

  if (labStage) {
    let labSnapRaf = 0;
    labStage.addEventListener('scroll', () => {
      if (labSnapRaf) return;
      labSnapRaf = requestAnimationFrame(() => {
        labSnapRaf = 0;
        const center = labStage.scrollLeft + (labStage.clientWidth || 0) / 2;
        let bestIdx = 0;
        let bestDist = Infinity;
        labCards.forEach((card, i) => {
          const c = (card.offsetLeft || 0) + (card.offsetWidth || 0) / 2;
          const d = Math.abs(c - center);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        });
        syncLabDots(bestIdx);
      });
    }, { passive: true });
  }

  const pauseLabVideo = (card) => {
    if (!card) return;
    const vid = card.querySelector('.sh-ad-video');
    const wasPlaying = card.classList.contains('is-playing');
    card.classList.remove('is-playing');
    if (!vid || (!wasPlaying && vid.paused)) return;
    if (typeof vid.pause === 'function') vid.pause();
  };

  const playLabVideo = (card) => {
    if (!card || card.classList.contains('is-playing')) return;
    labCards.forEach((c) => { if (c !== card) pauseLabVideo(c); });
    const vid = card.querySelector('.sh-ad-video');
    card.classList.add('is-playing');
    if (!vid) return;
    vid.muted = true;
    if (typeof vid.play === 'function') {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  };

  labCards.forEach((card) => {
    const vid = card.querySelector('.sh-ad-video');
    let lastPtr = 'mouse';
    if (vid) {
      vid.addEventListener('loadedmetadata', () => {
        try { if (vid.paused && vid.currentTime === 0) vid.currentTime = 0.05; } catch (_) {}
      }, { once: true });
    }
    card.addEventListener('pointerdown', (e) => { lastPtr = e?.pointerType || 'mouse'; });
    card.addEventListener('pointerenter', (e) => { if (e?.pointerType !== 'touch') playLabVideo(card); });
    card.addEventListener('mouseenter', () => playLabVideo(card));
    card.addEventListener('pointerleave', () => pauseLabVideo(card));
    card.addEventListener('mouseleave', () => pauseLabVideo(card));
    card.addEventListener('focusin', () => playLabVideo(card));
    card.addEventListener('focusout', () => pauseLabVideo(card));
    card.addEventListener('click', () => {
      if (lastPtr === 'touch') {
        if (card.classList.contains('is-playing')) pauseLabVideo(card);
        else playLabVideo(card);
      } else {
        playLabVideo(card);
      }
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (card.classList.contains('is-playing')) pauseLabVideo(card);
        else playLabVideo(card);
      }
    });
  });

  // 6. Contact Modal Open / Close / Pre-select Service
  const modal = document.getElementById('contact-modal');
  if (modal) {
    let lastModalTrigger = null;
    const select = modal.querySelector('select[name="service"]');
    const closeBtn = modal.querySelector('.contact-modal-close');
    const closeModal = () => {
      modal.hidden = true;
      lastModalTrigger?.focus();
      lastModalTrigger = null;
    };
    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element ? event.target.closest('[data-contact-popup-trigger]') : null;
      if (!trigger) return;
      if (event.preventDefault) event.preventDefault();
      if (select && trigger.dataset.service) {
        const opt = [...select.options].find((o) => o.text === trigger.dataset.service);
        if (opt) select.value = opt.value;
      }
      lastModalTrigger = trigger;
      modal.hidden = false;
      requestAnimationFrame(() => modal.querySelector('input:not([aria-hidden="true"])')?.focus());
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    modal.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
  }

  // 7. Fine-pointer depth enhancement (disabled for touch and reduced motion)
  const finePointer = Boolean(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
  if (!reduceMotion && finePointer) {
    document.querySelectorAll('[data-sh-depth]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--sh-rx', `${y * -4}deg`);
        card.style.setProperty('--sh-ry', `${x * 5}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--sh-rx', '0deg');
        card.style.setProperty('--sh-ry', '0deg');
      });
    });
  }

  // 8. Scroll Choreography (GSAP + ScrollTrigger with clean native fallback)
  const reveals = [...document.querySelectorAll('.sh-reveal')];
  const hasGsap = !reduceMotion && Boolean(window.gsap && window.ScrollTrigger);
  if (!hasGsap) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('visible'));
    } else {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
      reveals.forEach((el) => obs.observe(el));
    }
    return;
  }

  const { gsap, ScrollTrigger } = window;
  document.documentElement.classList.add('gsap-enabled');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.utils.toArray('.sh-reveal').forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.94) return;
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      }
    );
  });

  /* bs-drawer-sync: keep header + page scroll in sync with the full-screen drawer */
  try {
    const dNav = document.querySelector('.nav');
    const dDrawer = document.getElementById('navlinks');
    if (dNav && dDrawer && typeof MutationObserver !== 'undefined') {
      const dSync = () => {
        const open = dDrawer.classList.contains('open');
        dNav.classList.toggle('menu-open', open);
        document.documentElement.classList.toggle('bs-menu-open', open);
        if (!open) dDrawer.querySelectorAll('.navdrop.open').forEach((d) => {
          d.classList.remove('open');
          const b = d.querySelector(':scope > button');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      };
      new MutationObserver(dSync).observe(dDrawer, { attributes: true, attributeFilter: ['class'] });
      window.matchMedia('(min-width: 1121px)').addEventListener('change', (e) => {
        if (e.matches) { dDrawer.classList.remove('open'); dSync(); }
      });
      dSync();
    }
  } catch (_) {}
})();
