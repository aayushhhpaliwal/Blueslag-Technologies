  (() => {
    'use strict';
    const section = document.getElementById('clients');
    if (!section || section.dataset.blgInit === '1') return;
    section.dataset.blgInit = '1';
    const rowsHost = section.querySelector('[data-blg-rows]');
    if (!rowsHost) return;

    // Editable settings
    const ROW_COUNT = 3;          // rows alternate: left, right, left ...
    const SPEED_PX_PER_SEC = 38;  // same speed on every row

    // Editable client logos. tone: 'dark' puts a light logo on a navy tile;
    // tone: 'white-bg' blends a logo that has its own white background into the tile;
    // tone: 'pale' darkens a yellow / gold logo so it reads in the grayscale wall.
    const logos = [
      { name: 'Sree Leathers', src: 'https://sreeleathersonline.com/cdn/shop/files/baec57af-f453-4f7a-bc6b-43debbcebdde_260x.jpg?v=1797591763&width=320', tone: 'white-bg' },
      { name: 'BH Kraft', src: 'https://kraftonline.in/cdn/shop/files/BH_KRAFT_LOGO_page-0003_26320ff8-46a2-4fd9-8bc9-3fee20b1c0de.png?v=1777900687&width=320' },
      { name: 'Siya Jewel', src: 'https://siyajewel.com/cdn/shop/files/Siya_Logo.png?v=1729756036&width=320' },
      { name: 'Modern Canvas', src: 'https://www.moderncanvass.com/cdn/shop/files/Modern_Canvas_Gold_Monogram_Logo_b2fca1eb-d91e-42ec-9e99-790dfda00765.png?v=1792130830&width=320' },
      { name: 'Shoparo', src: 'https://shoparo.live/cdn/shop/files/ChatGPT_Image_Jul_8_2026_11_34_40_AM_ce1a0dc9-4890-475b-85e9-5461c3689b08.png?v=1783490783&width=320' },
      { name: 'Silicomolds', src: 'https://silicomolds.com/cdn/shop/files/silicomolds_logo.png?v=1725276180&width=320' },
      { name: 'Yarn Edit', src: 'https://yarnedit.com/cdn/shop/files/ChatGPT_Image_Aug_23_2026_at_12_47_30_AM_x320_084ff520-5dc9-4709-b3f3-9236df40b848.webp?v=1794832797&width=320' },
      { name: 'Ittybitty', src: 'https://theibss.com/cdn/shop/files/log_adcca061-7418-4e35-8752-3ea654302c91.png?v=1791806500&width=320' },
      { name: 'Kiddospedia', src: 'https://www.kiddospedia.com/cdn/shop/files/new_logo.png?v=1758957588&width=320' },
      { name: 'For You For Me', src: 'https://foryouforme.in/cdn/shop/files/WhatsApp_Image_2026-01-22_at_2.01.30_PM-removebg-preview.png?v=1769071166&width=320' },
      { name: 'Urban Edges', src: 'https://urbanedges.in/cdn/shop/files/a_clean_logo_on_a_white_background_in_black_large_e7b48916-ae03-4ac4-a0c5-22d5fe5c9583.png?v=1793785283&width=320' },
      { name: 'Poshtik', src: 'https://www.poshtik.in/cdn/shop/files/d7cba08c94612a3ff58522107c612c029ff918e6_d613de9d-190b-48da-b3b7-d742ad0020e4.png?v=1786011976&width=320' },
      { name: 'Inktle', src: 'https://inktle.com/cdn/shop/files/Logo-v1_3ae0eb2a-2add-4c45-aed9-4618135bff6c.png?v=1784286876&width=320' },
      { name: 'Mehndi Assets', src: 'https://mehndiassets.com/cdn/shop/files/GAAYUS_FINAL_MONO-removebg-preview_aaa40ae2-4cb2-45dd-a0e2-8d7b1d7574a8.png?v=1784098241&width=320' },
      { name: 'Atulixo', src: 'https://atulixo.shop/cdn/shop/files/Untitled_design_49_b8c5f275-35db-40eb-89a8-d8a430384e73.png?v=1790772812&width=320' },
      { name: 'Riyan Creation', src: 'https://riyancreation.com/cdn/shop/files/logo-01.png?v=1791181346&width=320', tone: 'dark' },
      { name: 'Lens2Cart', src: 'https://lens2cart.com/cdn/shop/files/l2c_page-0001.png?v=1774951391&width=320' },
      { name: 'Silly Rabbit', src: 'https://shop.sillyrabbit.in/cdn/shop/files/WhatsApp_Image_2026-11-27_at_7.15.50_PM.png?v=1796022952&width=320' },
      { name: 'Cosmetic Kingdom', src: 'https://www.cosmetickingdomindia.com/cdn/shop/files/WhatsApp_Image_2026-09-04_at_3.26.53_PM_0d4f80bc-99d2-47e5-8c4a-24530583fba3.png?v=1788522803&width=320' },
      { name: 'Amose', src: 'https://amose.in/cdn/shop/files/AMOSE_white_Logo.png?v=1787394912&width=320', tone: 'dark' },
      { name: 'Orkay Fragrance', src: 'https://orkayfragrance.com/cdn/shop/files/Orkay_logo_White.png?v=1723045634&width=320', tone: 'dark' },
      { name: 'Aquatech', src: 'https://onlineaquatech.com/cdn/shop/files/OG_Aquatech_Yellow_LOGO_in_white_bg_jpg.jpg?v=1783662008&width=320', tone: 'pale' },
      { name: 'Zynora World', src: 'https://zynoraworld.store/cdn/shop/files/ZYNORA_World_Family_Emblem.png?v=1794810437&width=320', tone: 'pale' },
      { name: 'Unique Sport', src: 'https://www.uniquesport.in/cdn/shop/files/sss.png?v=1768590645&width=320' },
      { name: 'Eco Mitra', src: 'https://www.ecomitratablewares.com/cdn/shop/files/ECO_MITRA_LOGO.png?v=1737636680&width=320' },
      { name: 'Rayva', src: 'https://semqpu-nc.myshopify.com/cdn/shop/files/Rayva_Logo_Silver.png?v=1791961375&width=320', tone: 'dark' }
    ];

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Round-robin so every row gets a mix of logos
    const rowCount = Math.max(1, Math.min(ROW_COUNT, logos.length));
    const groups = Array.from({ length: rowCount }, () => []);
    logos.forEach((logo, i) => groups[i % rowCount].push(logo));

    // Loop copies wait for the original logo, then reuse it from the browser cache,
    // so tiles never sit empty while they scroll into view.
    const settled = new Map();   // src -> 'ok' | 'error'
    const waiting = new Map();   // src -> [clone <img>]
    const showName = (img, logo) => {
      // Fall back to the brand name if a logo URL ever breaks
      const label = document.createElement('span');
      label.textContent = logo.name;
      label.style.cssText = 'font:700 15px/1.2 Manrope,sans-serif;color:' + (logo.tone === 'dark' ? '#fff' : '#242326') + ';text-align:center';
      img.replaceWith(label);
    };
    const release = (logo, state) => {
      settled.set(logo.src, state);
      (waiting.get(logo.src) || []).forEach((clone) => {
        if (state === 'ok') clone.src = logo.src;
        else showName(clone, logo);
      });
      waiting.delete(logo.src);
    };

    const buildSet = (items, isClone) => {
      const list = document.createElement('ul');
      list.className = 'blg-set';
      if (isClone) list.setAttribute('aria-hidden', 'true');
      items.forEach((logo) => {
        const item = document.createElement('li');
        item.className = 'blg-tile' + (logo.tone ? ` blg-tile--${logo.tone}` : '');
        const img = document.createElement('img');
        img.className = 'is-pending';
        img.alt = isClone ? '' : logo.name;
        img.decoding = 'async';
        img.draggable = false;
        img.addEventListener('load', () => {
          img.classList.remove('is-pending');
          if (!isClone) release(logo, 'ok');
        }, { once: true });
        img.addEventListener('error', () => {
          if (!isClone) release(logo, 'error');
          showName(img, logo);
        }, { once: true });
        item.append(img);
        list.append(item);
        if (!isClone) {
          img.loading = 'lazy';   // set before src so the browser can defer it
          img.src = logo.src;
        } else if (settled.get(logo.src) === 'ok') {
          img.src = logo.src;
        } else if (settled.get(logo.src) === 'error') {
          showName(img, logo);
        } else {
          if (!waiting.has(logo.src)) waiting.set(logo.src, []);
          waiting.get(logo.src).push(img);
        }
      });
      return list;
    };

    const rows = groups.map((items, index) => {
      const row = document.createElement('div');
      row.className = 'blg-row';
      row.dataset.dir = index % 2 === 0 ? 'left' : 'right';
      const track = document.createElement('div');
      track.className = 'blg-track';
      track.append(buildSet(items, false));
      row.append(track);
      rowsHost.append(row);
      return { row, track, items };
    });

    // Fill each track with enough copies to loop seamlessly, then size the animation
    const layout = () => {
      rows.forEach(({ row, track, items }) => {
        while (track.children.length > 1) track.lastElementChild.remove();
        row.classList.remove('is-ready');
        if (reduce.matches) return;
        const setWidth = track.firstElementChild.getBoundingClientRect().width;
        if (!setWidth) return;
        const copies = Math.ceil(row.clientWidth / setWidth) + 1;
        for (let i = 0; i < copies; i++) track.append(buildSet(items, true));
        row.style.setProperty('--blg-shift', `${setWidth}px`);
        row.style.setProperty('--blg-duration', `${(setWidth / SPEED_PX_PER_SEC).toFixed(2)}s`);
        void track.offsetWidth;
        row.classList.add('is-ready');
      });
    };

    let resizeTimer = 0;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 180);
    });
    reduce.addEventListener?.('change', layout);

    // Pause the loops while the section is off screen
    if ('IntersectionObserver' in window) {
      // Once the section is near, load every logo (not only those inside each row's visible strip)
      const preload = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        preload.disconnect();
        rowsHost.querySelectorAll('.blg-set:not([aria-hidden]) img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      }, { rootMargin: '900px 0px' });
      preload.observe(section);
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => section.classList.toggle('is-offscreen', !entry.isIntersecting));
      }, { rootMargin: '120px 0px' }).observe(section);
    }

    layout();
  })();
