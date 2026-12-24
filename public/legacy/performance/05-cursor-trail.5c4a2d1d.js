(() => {
  'use strict';
  if (window.__bsCursorTrail) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Editable settings
  const CONFIG = {
    // Areas with no trail (add data-trail-off to any element)
    offSelectors: '[data-trail-off]',
    // Set to true to switch the trail off over each page's hero (the first section inside main)
    skipHero: false,
    light: { accent: '2, 91, 149', particle: '2, 91, 149', grid: 'rgba(2, 91, 149, .6)' },   // brand blue on paper
    dark: { accent: '183, 229, 71', particle: '245, 245, 242', grid: 'rgba(245, 245, 242, .55)' }, // lime on navy
    gridSize: 22,
    spawnEvery: 14,    // px of pointer travel per particle
    maxParticles: 90
  };

  const start = () => {
    if (window.__bsCursorTrail) return;
    if (document.body.classList.contains('elementor-editor-active')) return;
    window.__bsCursorTrail = true;

    const hero = CONFIG.skipHero ? document.querySelector('main section') : null;
    const offEls = () => {
      const list = [...document.querySelectorAll(CONFIG.offSelectors)];
      if (hero) list.push(hero);
      return list;
    };
    let offList = offEls();

    // Layers
    const grid = document.createElement('div');
    grid.className = 'bs-trail-grid';
    grid.setAttribute('aria-hidden', 'true');
    const cursor = document.createElement('div');
    cursor.className = 'bs-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="bs-cursor__dot"></span>';
    const canvas = document.createElement('canvas');
    canvas.className = 'bs-trail-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(grid, canvas, cursor);

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const size = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener('resize', () => { size(); offList = offEls(); });

    // Light or dark under the pointer, read from the nearest painted background
    const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const parseColor = (str) => {
      const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/);
      if (m) {
        let a = m[4] === undefined ? 1 : parseFloat(m[4]);
        if (m[4] && m[4].endsWith('%')) a /= 100;
        return { r: +m[1], g: +m[2], b: +m[3], a };
      }
      const h = str.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
      if (h) {
        let x = h[1];
        if (x.length === 3) x = x.split('').map((c) => c + c).join('');
        return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16), a: 1 };
      }
      return null;
    };
    // Split a CSS list on top-level commas only
    const splitTop = (str) => {
      const out = [];
      let depth = 0, cur = '';
      for (const ch of str) {
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
      }
      if (cur.trim()) out.push(cur.trim());
      return out;
    };
    const DIRS = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 };
    // Colour of one gradient layer at the pointer (linear gradients are sampled
    // along their direction; radial and conic use their middle opaque stop)
    const gradientColor = (layer, rect, x, y) => {
      const m = layer.match(/^(?:repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s);
      if (!m) return null;
      const args = splitTop(m[2]);
      let dir = 180;
      if (args.length && !parseColor(args[0])) {
        const first = args.shift();
        if (m[1] === 'linear') {
          const deg = first.match(/^(-?[\d.]+)deg$/);
          const turn = first.match(/^(-?[\d.]+)turn$/);
          dir = deg ? +deg[1] : turn ? +turn[1] * 360 : (first in DIRS ? DIRS[first] : null);
        }
      }
      const stops = args.map((arg) => {
        const c = parseColor(arg);
        if (!c) return null;
        const p = arg.match(/(-?[\d.]+)%\s*$/);
        return { c, p: p ? +p[1] / 100 : null };
      }).filter(Boolean);
      if (!stops.length) return null;
      stops.forEach((st, i) => { if (st.p === null) st.p = stops.length === 1 ? 0 : i / (stops.length - 1); });
      if (m[1] !== 'linear' || dir === null) {
        const solid = stops.filter((st) => st.c.a > .5);
        return solid.length ? solid[Math.floor(solid.length / 2)].c : null;
      }
      const rad = dir * Math.PI / 180;
      const dx = Math.sin(rad), dy = -Math.cos(rad);
      const len = Math.abs(rect.width * dx) + Math.abs(rect.height * dy) || 1;
      const px = x - (rect.left + rect.width / 2), py = y - (rect.top + rect.height / 2);
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len + .5));
      let lo = stops[0], hi = stops[stops.length - 1];
      for (let i = 0; i < stops.length - 1; i++) {
        if (t >= stops[i].p && t <= stops[i + 1].p) { lo = stops[i]; hi = stops[i + 1]; break; }
      }
      if (t <= stops[0].p) return stops[0].c;
      if (t >= stops[stops.length - 1].p) return stops[stops.length - 1].c;
      const k = hi.p === lo.p ? 0 : (t - lo.p) / (hi.p - lo.p);
      const mix = (u, v) => u + (v - u) * k;
      return { r: mix(lo.c.r, hi.c.r), g: mix(lo.c.g, hi.c.g), b: mix(lo.c.b, hi.c.b), a: mix(lo.c.a, hi.c.a) };
    };
    // Light or dark under the pointer: the nearest painted background wins.
    // Add data-trail-tone="dark" or "light" to any element to set it by hand.
    const toneOf = (el, x, y) => {
      for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
        const forced = node.getAttribute('data-trail-tone');
        if (forced === 'dark' || forced === 'light') return forced;
        if (node.tagName === 'IMG' || node.tagName === 'VIDEO' || node.tagName === 'CANVAS') continue;
        const s = getComputedStyle(node);
        let colour = null;
        if (s.backgroundImage.includes('gradient')) {
          const rect = node.getBoundingClientRect();
          for (const layer of splitTop(s.backgroundImage)) {
            const c = gradientColor(layer, rect, x, y);
            if (c && c.a > .5) { colour = c; break; }
          }
        }
        if (!colour) {
          const bg = parseColor(s.backgroundColor);
          if (bg && bg.a > .5) colour = bg;
        }
        if (colour) return lum(colour.r, colour.g, colour.b) < .45 ? 'dark' : 'light';
      }
      return 'light';
    };

    let tx = -100, ty = -100;   // pointer
    let cx = -100, cy = -100;   // eased cursor dot
    let lx = -100, ly = -100;   // last spawn point
    let onLink = false;
    let enabled = false;
    let tone = 'light';
    let raf = 0;
    const parts = [];

    const setTone = (t) => {
      if (t === tone) return;
      tone = t;
      cursor.dataset.tone = t;
      grid.style.setProperty('--bs-trail-grid', CONFIG[t].grid);
    };
    cursor.dataset.tone = tone;
    grid.style.setProperty('--bs-trail-grid', CONFIG.light.grid);

    const spawn = (x, y, accent, burst) => {
      const ang = Math.random() * Math.PI * 2;
      const sp = burst ? .6 + 1.4 * Math.random() : .15 * Math.random();
      parts.push({
        x: x + (burst ? 0 : (Math.random() - .5) * 10),
        y: y + (burst ? 0 : (Math.random() - .5) * 10),
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        born: performance.now(),
        life: burst ? 650 : 1100 * (.7 + .5 * Math.random()),
        r: burst ? 1.8 : 1 + 1.1 * Math.random(),
        accent,
        tone
      });
      if (parts.length > CONFIG.maxParticles) parts.shift();
    };

    const frame = (now) => {
      raf = 0;
      cx += (tx - cx) * .2;
      cy += (ty - cy) * .2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      // Grid layer follows the pointer; its dots stay locked to the page grid
      const g = CONFIG.gridSize;
      const gx = tx - 240, gy = ty - 240;
      grid.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      grid.style.backgroundPosition = `${-(((gx % g) + g) % g)}px ${-(((gy % g) + g) % g)}px`;

      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          const t = (now - p.born) / p.life;
          if (t >= 1) { parts.splice(i, 1); continue; }
          if (onLink && !p.accent) {
            p.x += (cx - p.x) * .08;
            p.y += (cy - p.y) * .08;
          } else {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= .96;
            p.vy *= .96;
          }
          const strong = p.accent || onLink;
          const pal = CONFIG[p.tone];
          const alpha = (1 - t) * (strong ? .85 : (p.tone === 'dark' ? .4 : .45));
          ctx.fillStyle = `rgba(${strong ? pal.accent : pal.particle}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 - .4 * t), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > .1 || parts.length) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const inOffArea = (x, y, target) => {
      if (target && target.closest && target.closest(CONFIG.offSelectors)) return true;
      return offList.some((el) => {
        const r = el.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
    };
    const hide = () => {
      enabled = false;
      cursor.dataset.visible = 'false';
      grid.classList.remove('is-on');
    };

    let lastTarget = null;
    let toneAt = 0;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      const target = e.target instanceof Element ? e.target : null;

      if (inOffArea(tx, ty, target)) {
        if (enabled) hide();
        // Snap so the dot does not glide in from the hero when it reappears
        cx = tx; cy = ty; lx = tx; ly = ty;
        kick();
        return;
      }
      if (!enabled) { enabled = true; cx = tx; cy = ty; lx = tx; ly = ty; }
      cursor.dataset.visible = 'true';
      grid.classList.add('is-on');

      // Re-read the tone when the element changes, and a few times a second
      // inside one element (gradients change colour across a section)
      const now = performance.now();
      if (target !== lastTarget || now - toneAt > 120) {
        toneAt = now;
        setTone(target ? toneOf(target, tx, ty) : 'light');
      }
      if (target !== lastTarget) {
        lastTarget = target;
        onLink = !!(target && target.closest('a, button, summary, label, input, select, textarea, [role="button"], [data-case-open]'));
        cursor.dataset.state = onLink ? 'link' : 'idle';
      }

      const typing = target && target.closest('input, textarea, select');
      const dist = Math.hypot(tx - lx, ty - ly);
      if (!typing && dist > CONFIG.spawnEvery) {
        const n = Math.min(4, Math.floor(dist / CONFIG.spawnEvery));
        for (let k = 1; k <= n; k++) spawn(lx + (tx - lx) * k / n, ly + (ty - ly) * k / n, onLink, false);
        lx = tx;
        ly = ty;
      }
      kick();
    }, { passive: true });

    // Page scroll changes what sits under a still pointer
    window.addEventListener('scroll', () => {
      lastTarget = null;
      if (tx < 0) return;
      const under = document.elementFromPoint(tx, ty);
      if (inOffArea(tx, ty, under)) { if (enabled) hide(); return; }
      if (under) setTone(toneOf(under, tx, ty));
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || !enabled) return;
      cursor.classList.add('is-down');
      for (let k = 0; k < 9; k++) spawn(e.clientX, e.clientY, true, true);
      kick();
    });
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
