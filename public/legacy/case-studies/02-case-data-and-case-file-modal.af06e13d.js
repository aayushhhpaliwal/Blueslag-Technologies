  (() => {
    'use strict';
    if (window.bsCases) return;

    // Editable filter categories (key: label)
    const CATS = {
      performance: 'Performance Ads',
      ugc: 'UGC & Creative',
      cro: 'CRO',
      shopify: 'Shopify Builds',
      social: 'Social Media'
    };

    // Editable case studies.
    //   metrics:    [{ value: '<figure>', label: '<what it measures>' }]  (only real, verified numbers)
    //   quote:      a verified client review; highlight = the phrase to mark inside it
    //   screenshot: full-length mobile screenshot of the live store (shown in a scrollable phone)
    //   cover:      square case-study cover image (shown on cards, in the hero stack and the case modal)
    const CASES = [
      {
        slug: 'tavixa', brand: 'Tavixa', initials: 'TX',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Tavixa_jewellery_Shopify_case_study-3.png?v=1797938830',
        cats: ['shopify', 'performance'],
        result: 'From concept to a fully scaling brand, with consistent growth and solid ROAS.',
        summary: 'We built a high-converting store first, then drove targeted paid traffic into it.',
        scope: ['Shopify store build', 'Performance marketing'],
        highlight: 'consistent growth and solid ROAS',
        quote: 'Blueslag has been instrumental in taking Tavixa from concept to a fully scaling brand. … Their combined approach—building a high-converting store first and driving targeted traffic second—has delivered consistent growth and solid ROAS.'
      },
      {
        slug: 'silicomolds', brand: 'SILICOMOLDS', initials: 'SM',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/SILICOMOLDS_Shopify_case_study-2.png?v=1797938829',
        logo: 'https://silicomolds.com/cdn/shop/files/silicomolds_logo.png?v=1725276180&width=320',
        cats: ['performance', 'ugc', 'shopify'],
        result: 'High-converting ad funnels that delivered immediate, measurable results.',
        summary: 'Scaling ads while staying profitable was the constant challenge. We took over paid acquisition and rebuilt the funnels.',
        scope: ['Paid acquisition strategy', 'Ad funnels', 'UGC production'],
        highlight: 'high-converting ad funnels that delivered immediate, measurable results',
        quote: 'Before partnering with them, scaling our ad campaigns while maintaining profitability was a constant challenge. Blueslag took full control of our paid acquisition strategy and structured high-converting ad funnels that delivered immediate, measurable results.'
      },
      {
        slug: 'bamboo-india', brand: 'Bamboo India', initials: 'BI',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Bamboo_India_Shopify_case_study-4.png?v=1797938830',
        cats: ['shopify'],
        result: 'The whole customer journey improved, from product discovery to checkout.',
        summary: 'A Shopify rebuild that opened up better online growth opportunities.',
        scope: ['Shopify development', 'Store rebuild', 'Checkout journey'],
        highlight: 'complete customer journey from product discovery to checkout',
        quote: 'Requirement gathering, execution and support everything is excellent. They improved the complete customer journey from product discovery to checkout and helped us unlock better online growth opportunities.'
      },
      {
        slug: 'aavira', brand: 'Aavira', initials: 'AV', cats: ['shopify'],
        logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/thumbnail_bf5d03c2-8fcd-4d4a-a5f4-bb3e6148bed9-1.png',
        url: 'https://aavirafoods.in/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-aavirafoods-in-2026-11-16-18_03_01_2.png?v=1794834734',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Aavira_s_Sweet_Shopify_Storefront.png?v=1797932763'
      },
      {
        slug: 'poshtik', brand: 'Poshtik', initials: 'PK', cats: ['shopify'],
        logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/WhatsApp_Image_2026-06-16_at_4.20.30_PM-removebg-preview_6d2c7fc6-3644-4461-926b-b554d2ffd395-1.png',
        url: 'https://www.poshtik.in/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-poshtik-in-2026-11-16-18_41_07.png?v=1794834856',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Poshtik__from_chakki_to_checkout.png?v=1797933007'
      },
      {
        slug: 'smitam', brand: 'Smitam', initials: 'ST', cats: ['shopify'],
        logo: 'https://smitamlifestyle.com/cdn/shop/files/Smitam_Logo_39ebc32d-47ce-4ae1-9086-133e7c2d3e60.png?v=1785234332',
        url: 'https://smitamlifestyle.com/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-smitamlifestyle-2026-12-01-18_23_12.png?v=1796129681',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Smitam_s_Handcrafted_Shopify_Case_Study_1.png?v=1797933855'
      },
      {
        slug: 'lens-2-kart', brand: 'Lens 2 Kart', initials: 'L2', cats: ['shopify'],
        logo: 'https://blueslag.com/ambesh/wp-content/uploads/2026/10/imgi_2_l2c_page-0001-scaled.png',
        url: 'https://lens2cart.com/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0784/0831/9113/files/screencapture-lens2cart-2026-11-16-17_40_04.png?v=1794831880',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Lens2Cart_Shopify_eyewear_case_study.png?v=1797934935'
      },
      {
        slug: 'cosmetic-kingdom', brand: 'Cosmetic Kingdom', initials: 'CK', cats: ['shopify'],
        logo: 'https://cosmetickingdomindia.com/cdn/shop/files/WhatsApp_Image_2026-09-04_at_3.26.53_PM_0d4f80bc-99d2-47e5-8c4a-24530583fba3.png?v=1788522803',
        url: 'https://cosmetickingdomindia.com/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/cosmetic_kingdom.png?v=1796122234',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Cosmetic_Kingdom_Shopify_Beauty_Case_Study.png?v=1797935184'
      },
      {
        slug: 'inktle', brand: 'Inktle', initials: 'IN', cats: ['shopify'],
        logo: 'https://inktle.com/cdn/shop/files/Logo-v1_3ae0eb2a-2add-4c45-aed9-4618135bff6c.png?v=1784286876',
        url: 'https://inktle.com/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-inktle-2026-12-01-17_45_16.png?v=1796127362',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/Inktle_x_Blueslag_Case_Study_1.png?v=1797934933'
      },
      {
        slug: 'the-flavour-bag', brand: 'The Flavour Bag', initials: 'FB', cats: ['shopify'],
        logo: 'https://theflavorbag.com/cdn/shop/files/Official_The_Flavor_Bag_logo_Logo_-_Landscape_80697af9-fc6a-42fe-9568-cbdb26aec8a8.png?v=1775297227',
        url: 'https://theflavorbag.com/',
        screenshot: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/screencapture-theflavorbag-2026-12-01-18_02_23.png?v=1796128372',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/The_Flavor_Bag_Shopify_Showcase-6.png?v=1797938830'
      },
      {
        slug: 'zynora-world', brand: 'ZynoraWorld', initials: 'ZW', cats: ['shopify'],
        logo: 'https://zynoraworld.store/cdn/shop/files/ZYNORA_World_Family_Emblem.png?v=1794810437&width=320',
        url: 'https://zynoraworld.store/',
        cover: 'https://cdn.shopify.com/s/files/1/0562/5525/0526/files/ZynoraWorld_Shopify_Case_Study-5.png?v=1797938830',
        result: 'A fashion and lifestyle Shopify store, designed and built mobile-first.',
        summary: 'Bags, accessories and scarves, organised so shoppers can browse by category from the first screen. Open the live store to see it working.',
        scope: ['Shopify design', 'Theme development', 'Mobile UX']
      }
    ];

    // Defaults for store builds that have no written case yet
    CASES.forEach((c) => {
      if (c.screenshot) {
        c.result = c.result || 'A full Shopify storefront, designed and built mobile-first.';
        c.summary = c.summary || (c.cover
          ? 'Switch to Live build to scroll the full mobile homepage, or open the live store to see it working.'
          : 'Scroll through the full mobile homepage, or open the live store to see it working.');
        c.scope = c.scope || ['Shopify design', 'Theme development', 'Mobile UX'];
      }
      c.scope = c.scope || [];
      c.metrics = c.metrics || [];
    });

    const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z"/></svg>';
    const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const bySlug = new Map(CASES.map((c) => [c.slug, c]));
    const catLabel = (c) => c.cats.map((k) => CATS[k] || k).join(' · ');
    // Cover at a given width (Shopify CDN resizes on the fly)
    const coverSrc = (c, w) => (c.cover ? `${c.cover}${c.cover.includes('?') ? '&' : '?'}width=${w}` : '');

    // Quote with the highlight phrase wrapped in <mark>
    const fillQuote = (target, text, phrase) => {
      target.replaceChildren();
      const full = `“${text}”`;
      const at = phrase ? full.indexOf(phrase) : -1;
      if (at < 0) { target.append(document.createTextNode(full)); return; }
      const mark = document.createElement('mark');
      mark.textContent = phrase;
      target.append(document.createTextNode(full.slice(0, at)), mark, document.createTextNode(full.slice(at + phrase.length)));
    };

    const modal = document.getElementById('cf-modal');
    const api = { CASES, CATS, bySlug, catLabel, coverSrc, fillQuote, STAR, open: () => {} };
    window.bsCases = api;
    if (!modal) return;

    const q = (sel) => modal.querySelector(sel);
    const visual = q('[data-cf-visual]');
    const kicker = q('[data-cf-kicker]');
    const title = q('[data-cf-title]');
    const result = q('[data-cf-result]');
    const summary = q('[data-cf-summary]');
    const scopeWrap = q('[data-cf-scope-wrap]');
    const scope = q('[data-cf-scope]');
    const quote = q('[data-cf-quote]');
    const live = q('[data-cf-live]');
    const count = q('[data-cf-count]');
    const closeBtn = q('.cf-close');
    const body = q('.cf-body');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let list = CASES;
    let index = 0;
    let lastTrigger = null;
    let closeTimer = 0;

    // Which view the modal shows for cases with both a cover and a live build
    let visualMode = 'cover';

    const renderVisual = (c) => {
      visual.replaceChildren();
      const showCover = c.cover && !(c.screenshot && visualMode === 'shot');
      if (c.cover && c.screenshot) {
        const sw = document.createElement('div');
        sw.className = 'cf-switch';
        sw.setAttribute('role', 'group');
        sw.setAttribute('aria-label', 'Case visual');
        [['cover', 'Case study'], ['shot', 'Live build']].forEach(([mode, label]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.setAttribute('aria-pressed', String((mode === 'cover') === showCover));
          b.addEventListener('click', () => {
            if (visualMode === mode) return;
            visualMode = mode;
            renderVisual(c);
            const again = visual.querySelector(`.cf-switch button:nth-child(${mode === 'cover' ? 1 : 2})`);
            if (again) again.focus();
          });
          sw.append(b);
        });
        visual.append(sw);
      }
      if (showCover) {
        const fig = document.createElement('figure');
        fig.className = 'cf-cover';
        const img = document.createElement('img');
        img.alt = `${c.brand} case study cover by Blueslag`;
        img.decoding = 'async';
        img.width = 1080;
        img.height = 1080;
        // 720 is the size the library cards already loaded, so it is usually cached
        img.srcset = `${coverSrc(c, 720)} 720w, ${coverSrc(c, 1080)} 1080w`;
        img.sizes = '(max-width: 860px) 340px, 420px';
        img.src = coverSrc(c, 720);
        fig.append(img);
        visual.append(fig);
        return;
      }
      if (c.screenshot) {
        const phone = document.createElement('div');
        phone.className = 'cf-phone';
        const screen = document.createElement('div');
        screen.className = 'cf-phone-screen';
        screen.tabIndex = 0;
        screen.setAttribute('aria-label', `${c.brand} mobile homepage, scrollable`);
        const img = document.createElement('img');
        img.alt = `Full mobile homepage of ${c.brand}`;
        img.decoding = 'async';
        img.src = c.screenshot;
        screen.append(img);
        phone.append(screen);
        const hint = document.createElement('span');
        hint.className = 'cf-phone-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = 'Scroll the live build ↓';
        visual.append(phone, hint);
        screen.addEventListener('scroll', () => { hint.hidden = screen.scrollTop > 6; }, { passive: true });
        return;
      }
      const wrap = document.createElement('div');
      wrap.className = 'cf-mono';
      if (c.logo) {
        const chip = document.createElement('span');
        chip.className = 'cf-mono-logo';
        const img = document.createElement('img');
        img.alt = `${c.brand} logo`;
        img.src = c.logo;
        chip.append(img);
        wrap.append(chip);
      }
      const mark = document.createElement('span');
      mark.className = 'cf-mono-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = c.initials;
      wrap.append(mark);
      if (c.metrics.length) {
        const grid = document.createElement('div');
        grid.className = 'cf-big-metrics';
        c.metrics.forEach((m) => {
          const item = document.createElement('div');
          item.className = 'cf-big-metric';
          const v = document.createElement('strong');
          v.textContent = m.value;
          const l = document.createElement('span');
          l.textContent = m.label;
          item.append(v, l);
          grid.append(item);
        });
        wrap.append(grid);
      }
      if (c.quote) {
        const stars = document.createElement('span');
        stars.className = 'cf-stars';
        stars.innerHTML = STAR.repeat(5);
        const em = document.createElement('em');
        em.textContent = '5.0 · Shopify Partner review';
        stars.append(em);
        wrap.append(stars);
      }
      visual.append(wrap);
    };

    const render = () => {
      const c = list[index];
      if (!c) return;
      renderVisual(c);
      kicker.textContent = catLabel(c);
      title.textContent = c.brand;
      result.textContent = c.result;
      summary.textContent = c.summary;
      summary.hidden = !c.summary;
      scope.replaceChildren(...c.scope.map((s) => {
        const li = document.createElement('li');
        li.textContent = s;
        return li;
      }));
      scopeWrap.hidden = !c.scope.length;
      if (c.quote) {
        fillQuote(quote, c.quote, c.highlight);
        const foot = document.createElement('footer');
        foot.innerHTML = CHECK;
        foot.append(document.createTextNode(`Verified Shopify Partner review · ${c.brand}`));
        quote.append(foot);
        quote.hidden = false;
      } else {
        quote.hidden = true;
      }
      if (c.url) {
        live.href = c.url;
        live.hidden = false;
      } else {
        live.removeAttribute('href');
        live.hidden = true;
      }
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
      body.scrollTop = 0;
    };

    const getFocusable = () => [...modal.querySelectorAll('button:not([disabled]):not([hidden]), a[href]:not([hidden]), [tabindex="0"]')]
      .filter((el) => el.offsetParent !== null);

    const open = (slug, scopeList, trigger) => {
      const pool = Array.isArray(scopeList) && scopeList.length ? scopeList : CASES;
      const at = pool.findIndex((c) => c.slug === slug);
      list = at >= 0 ? pool : CASES;
      index = Math.max(0, list.findIndex((c) => c.slug === slug));
      clearTimeout(closeTimer);
      lastTrigger = trigger || document.activeElement;
      visualMode = 'cover';
      if (document.body) { const portal = (document.getElementById('bs-portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'bs-portal', className: 'bs-page' }))); if (modal.parentElement !== portal) portal.append(modal); }
      render();
      modal.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('is-open'));
      closeBtn.focus({ preventScroll: true });
    };
    api.open = open;

    const close = (restoreFocus = true) => {
      modal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      clearTimeout(closeTimer);
      const finish = () => {
        modal.hidden = true;
        if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.offsetParent !== null) {
          lastTrigger.focus({ preventScroll: true });
        }
      };
      if (reduce || !restoreFocus) finish();
      else closeTimer = setTimeout(finish, 260);
    };

    // Any [data-case-open="slug"] on the page opens that case file
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const opener = target.closest('[data-case-open]');
      if (opener) {
        event.preventDefault();
        // Pool for Previous/Next: the library's current filter, a [data-case-pool="cat"] group, or every case
        const group = opener.closest('[data-case-pool]');
        let pool = CASES;
        if (typeof api.currentList === 'function' && opener.closest('#cs-library')) pool = api.currentList();
        else if (group) pool = CASES.filter((c) => c.cats.includes(group.getAttribute('data-case-pool')));
        open(opener.getAttribute('data-case-open'), pool, opener);
        return;
      }
      // Hand over to the contact or booking popup
      if (!modal.hidden && target.closest('#cf-modal [data-contact-popup-trigger], #cf-modal [data-calendly-popup-trigger]')) {
        close(false);
      }
    });

    closeBtn.addEventListener('click', () => close());
    modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
    modal.querySelectorAll('[data-cf-step]').forEach((btn) => btn.addEventListener('click', () => {
      index = (index + Number(btn.dataset.cfStep) + list.length) % list.length;
      render();
    }));
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (event.target instanceof Element && event.target.closest('.cf-phone-screen')) return;
        index = (index + (event.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
        render();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  })();
