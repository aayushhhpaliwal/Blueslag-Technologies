import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../Creative.html', import.meta.url), 'utf8');

test('Creative.html is Elementor-ready, balanced, syntactically valid, and free of unresolved local hashes', () => {
  assert.doesNotMatch(html, /<!doctype html>|<\/?(?:html|head|body)\b/i);

  for (const tag of ['div', 'section', 'main', 'header', 'footer', 'style', 'script']) {
    const opens = (html.match(new RegExp(`<${tag}\\b`, 'gi')) ?? []).length;
    const closes = (html.match(new RegExp(`<\\/${tag}>`, 'gi')) ?? []).length;
    assert.equal(opens, closes, `unbalanced <${tag}> tags (${opens} vs ${closes})`);
  }

  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  assert.ok(styles.length >= 6, `expected modular <style> blocks, got ${styles.length}`);
  styles.forEach((css, index) => {
    const opens = (css.match(/\{/g) ?? []).length;
    const closes = (css.match(/\}/g) ?? []).length;
    assert.equal(opens, closes, `unbalanced CSS braces in <style> #${index + 1} (${opens} vs ${closes})`);
  });

  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).filter((s) => s.trim().length > 0);
  assert.ok(scripts.length >= 2, `expected inline scripts, got ${scripts.length}`);
  scripts.forEach((src, index) => {
    assert.doesNotThrow(() => new Function(src), `syntax error in <script> #${index + 1}`);
  });
  assert.match(html, /gsap@3\.12\.5\/dist\/gsap\.min\.js/);
  assert.match(html, /gsap@3\.12\.5\/dist\/ScrollTrigger\.min\.js/);

  const buttons = [...html.matchAll(/<button\b([^>]*)>/gi)].map((m) => m[1]);
  assert.ok(buttons.length >= 16, `expected interactive buttons, got ${buttons.length}`);
  buttons.forEach((attrs, index) => {
    assert.match(attrs, /\btype\s*=\s*["'](?:button|submit|reset)["']/i, `button #${index + 1} missing explicit type=`);
  });

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(duplicateIds, [], `duplicate IDs found: ${duplicateIds.join(', ')}`);

  const idSet = new Set(ids);
  for (const requiredId of [
    'creative-hero',
    'what-we-offer',
    'adobe-3d-stack',
    'blender-3d-modeling',
    'cr-3d-stage',
    'reel-video-system',
    'brand-storytelling',
    'ai-video-ugc',
    'landing-pages',
    'creative-cta',
    'cr-hero-card',
    'contact-modal'
  ]) {
    assert.ok(ids.includes(requiredId), `missing required id="${requiredId}"`);
  }

  const hashTargets = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  const missingTargets = hashTargets.filter((t) => !idSet.has(t));
  assert.deepEqual(missingTargets, [], `unresolved local #hash targets: ${missingTargets.join(', ')}`);
});

test('Creative.html highlights only requested core icons, Blender 3D product modeling, and all 4 Creative & UGC pillars', () => {
  for (const label of [
    'Creative &amp; UGC',
    'Reel Video System',
    'Brand Storytelling',
    'AI Video &amp; UGC',
    'Landing Pages',
    'Premiere Pro',
    'After Effects',
    'Adobe XD',
    'Photoshop',
    'Illustrator',
    'Blender',
    '3D MODELING OF PRODUCT',
    'UGC Content',
    'Interactive UI/UX',
    'Hero Banner',
    'A+ Banner of Products',
    'Social Media Posts',
    'UGC Reel',
    '3D Product Modeling',
    'USP Icons',
    'Logo Designing',
    'Social Media Management',
    'Weekly Calendar'
  ]) {
    assert.ok(html.includes(label), `missing creative suite or pillar coverage: ${label}`);
  }

  // Ensure bloated full Adobe Creative Cloud suite listing was removed
  for (const unwanted of [
    'InDesign',
    'Audition',
    'Media Encoder',
    'Lightroom',
    'Firefly',
    'Substance 3D',
    'Adobe Aero',
    'WebXR'
  ]) {
    assert.equal(html.includes(unwanted), false, `unexpected bloated suite app present: ${unwanted}`);
  }

  const iconTiles = html.match(/class="cr-icon-tile"/g) ?? [];
  assert.equal(iconTiles.length, 6, `expected exact 6 core tech icons, found ${iconTiles.length}`);
  for (const key of ['pr', 'ae', 'xd', 'ps', 'ai', 'bl']) {
    assert.ok(html.includes(`data-tool-key="${key}"`), `missing tool icon button for ${key}`);
  }

  assert.equal((html.match(/class="cr-creative-card"/g) ?? []).length, 8);
  assert.equal((html.match(/\.mp4#t=0\.1"/g) ?? []).length, 8);
  assert.equal((html.match(/data-lab-dot="/g) ?? []).length, 8);
  // 2 page assets + 6 real reel stills for the hero card (crImg)
  assert.equal((html.match(/data:image\/webp;base64,/g) ?? []).length, 8);
  assert.equal((html.match(/data-offer-cat="/g) ?? []).length, 12);
  assert.equal(/__[A-Z0-9_]+_DATA_URI__/.test(html), false, 'unresolved asset Data URI marker remaining');
  assert.match(html, /class="bsce" id="cr-hero-card"/);
  assert.match(html, /CREATIVE \/ COMMERCE[\s\S]*?From scroll to sale\./);
  assert.match(html, /01 · Top hooks[\s\S]*?02 · Storefront[\s\S]*?03 · Cadence/);
  assert.match(html, /@container \(max-width:420px\)/);
  assert.match(html, /id="cr-lab-stage"/);
  assert.match(html, /id="cr-lab-prev"[\s\S]*?id="cr-lab-dots"[\s\S]*?id="cr-lab-slide-count"[\s\S]*?id="cr-lab-next"/);
  assert.match(html, /class="cr-lab-badge"/);
  assert.match(html, /\.cr-creative-card\s*\{[\s\S]*?aspect-ratio:\s*9\s*\/\s*16/);
  assert.match(html, /@media \(max-width:\s*800px\)[\s\S]*?\.cr-lab-stage\s*\{[^}]*overflow-x:\s*auto;\s*scroll-snap-type:\s*x mandatory/);
  assert.match(html, /const updateLabSpread\s*=\s*\(\)\s*=>\s*\{[\s\S]*?setProperty\('--lab-spread'/);
  for (const [, attrs] of html.matchAll(/<video\b([^>]*)class="cr-ad-video"([^>]*)>/g)) {
    assert.match(attrs, /\bmuted\b/);
    assert.doesNotMatch(attrs, /\bautoplay\b/);
  }
  assert.equal((html.match(/class="cr-lp-card cr-reveal"/g) ?? []).length, 3);
  assert.match(html, /\.cr-lp-viewport\s+img\s*\{[\s\S]*?will-change:\s*transform/);
  assert.match(html, /\.cr-lp-card:hover\s+\.cr-lp-viewport\s+img[\s\S]*?--lp-scroll-dur,\s*10s/);
});

test('Creative.html links Home, Experimentation, Performance Marketing, and modal inquiry cleanly', () => {
  assert.match(html, /href="https:\/\/blueslag\.com\/"/);
  assert.match(html, /href="https:\/\/blueslag\.com\/experiment\/"/);
  assert.match(html, /href="https:\/\/blueslag\.com\/performance\/"/);
  assert.match(html, /<a class="mega-head-link" href="#creative-hero" aria-current="page">/);
  assert.match(html, /https:\/\/formsubmit\.co\/ajax\/blueslagtech@gmail\.com/);
  assert.ok(html.includes('225'));
  assert.ok(html.includes('5.0/5'));
});

test('Creative.html interactive craft switcher, tool dock icons, 3D split lens, hover reels, storyboard, and UGC mixer run without error', () => {
  const inlineScripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).filter((s) => s.trim().length > 0);
  const mainScript = inlineScripts[1];
  assert.ok(mainScript, 'missing main creative script');

  const makeEl = (tag = 'div', ds = {}, attrs = {}) => {
    const l = {};
    const a = { ...attrs };
    const classes = new Set();
    const styleProps = {};
    return {
      tagName: tag.toUpperCase(),
      dataset: ds,
      hidden: false,
      muted: false,
      paused: true,
      currentTime: 0,
      textContent: '',
      value: '',
      children: [],
      elements: {},
      style: {
        setProperty(k, v) { styleProps[k] = v; },
        getPropertyValue(k) { return styleProps[k] || ''; }
      },
      _styleProps: styleProps,
      classList: {
        add(...c) { c.forEach((x) => classes.add(x)); },
        remove(...c) { c.forEach((x) => classes.delete(x)); },
        toggle(c, f) { if (f === undefined) { if (classes.has(c)) { classes.delete(c); return false; } classes.add(c); return true; } if (f) classes.add(c); else classes.delete(c); return !!f; },
        contains(c) { return classes.has(c); }
      },
      setAttribute(k, v) { a[k] = String(v); },
      getAttribute(k) { return a[k] ?? null; },
      removeAttribute(k) { delete a[k]; },
      addEventListener(t, fn) { (l[t] ??= []).push(fn); },
      dispatch(t, ev = {}) { (l[t] ??= []).forEach((fn) => fn(ev)); },
      replaceChildren(...nodes) { this.children = nodes; },
      append() {},
      before() {},
      matches() { return false; },
      closest() { return null; },
      querySelector(sel) { return sel === '.cr-ad-video' ? this._vid || null : null; },
      querySelectorAll() { return []; },
      getBoundingClientRect() { return { left: 0, top: 0, width: 400, height: 300, bottom: 200 }; },
      focus() {}
    };
  };

  const bsceModes = ['0', '1', '2'].map((m) => makeEl('button', { mode: m }, { 'aria-pressed': String(m === '0') }));
  const bscePanels = ['0', '1', '2'].map((p) => {
    const el = makeEl('section', { panel: p });
    el.hidden = p !== '0';
    return el;
  });
  const bsceHooks = ['0', '1', '2'].map((h) => makeEl('button', { hook: h }, { 'aria-pressed': String(h === '0') }));
  const bsceArts = ['0', '1', '2', '3'].map((a) => makeEl('button', { art: a }, { 'aria-pressed': String(a === '0') }));
  const bsceViews = ['0', '1', '2', '3'].map((v) => makeEl('div', { view: v }));
  const bsceItems = ['0', '1', '2'].map((i) => makeEl('div', { item: i }));
  const bsceAccs = ['0', '1', '2'].map((i) => makeEl('button', { acc: i }, { 'aria-expanded': String(i === '0') }));
  const bsceThumbs = ['daisy', 'heart', 'earring'].map((k) => makeEl('button', { thumb: k }));
  const bsceFinishes = ['Gold', 'Silver', 'Rose gold'].map((k) => makeEl('button', { finish: k }));
  const bsceShades = ['solid', 'wire', 'rendered'].map((k) => makeEl('button', { shadeBtn: k }));
  const bsceImgs = ['earring', 'daisy', 'banner'].map((k) => makeEl('img', { crImg: k }));
  const bsceDayButtons = [];
  const bsceDaysWrap = makeEl('div');
  bsceDaysWrap.append = (node) => {
    node.querySelector = () => makeEl('small');
    bsceDayButtons.push(node);
  };
  const bscePdpMain = makeEl('img');
  const bsceFinishLabel = makeEl('b');
  const bsceAtc = makeEl('button');
  const bsceBagCount = makeEl('b');
  const bsce3dVp = makeEl('div', { shade: 'rendered' });
  const bsceShadeStatus = makeEl('span');
  const bscePostImg = makeEl('img');
  const bsceArtLabel = makeEl('span');
  const bsceDayLabel = makeEl('div');
  const bsceTask = makeEl('strong');
  const bsceTaskDesc = makeEl('div');
  const bscePostTitle = makeEl('strong');
  const bsceStatus = makeEl('strong');
  const bsceWeekSummary = makeEl('span');
  const bsceMeterFill = makeEl('i');
  const bsceCaption = makeEl('div');
  const bsceProgressFill = makeEl('i');
  const bscePlayBtn = makeEl('button');
  const bscePublishBtn = makeEl('button');
  const bsceAutoBtn = makeEl('button', {}, { 'aria-pressed': 'true' });
  const bsceArtNextBtn = makeEl('button');
  const bsceNodes = {
    '[data-play]': bscePlayBtn,
    '.bsce-caption': bsceCaption,
    '.bsce-progress i': bsceProgressFill,
    '[data-art-label]': bsceArtLabel,
    '[data-pdp-main]': bscePdpMain,
    '[data-finish-label]': bsceFinishLabel,
    '[data-atc]': bsceAtc,
    '[data-bag-count]': bsceBagCount,
    '.bsce-3d-vp': bsce3dVp,
    '[data-shade-status]': bsceShadeStatus,
    '[data-post-img]': bscePostImg,
    '[data-day-label]': bsceDayLabel,
    '[data-task]': bsceTask,
    '[data-task-desc]': bsceTaskDesc,
    '[data-post-title]': bscePostTitle,
    '[data-status]': bsceStatus,
    '[data-publish]': bscePublishBtn,
    '[data-week-summary]': bsceWeekSummary,
    '.bsce-meter i': bsceMeterFill,
    '.bsce-days': bsceDaysWrap,
    '[data-art-next]': bsceArtNextBtn,
    '[data-auto]': bsceAutoBtn,
  };
  const heroCard = makeEl('div');
  heroCard.querySelector = (s) => bsceNodes[s] || null;
  heroCard.querySelectorAll = (s) => {
    if (s === '[data-mode]') return bsceModes;
    if (s === '[data-panel]') return bscePanels;
    if (s === '[data-hook]') return bsceHooks;
    if (s === '[data-art]') return bsceArts;
    if (s === '[data-day]') return bsceDayButtons;
    if (s === '[data-view]') return bsceViews;
    if (s === '[data-item]') return bsceItems;
    if (s === '[data-acc]') return bsceAccs;
    if (s === '[data-thumb]') return bsceThumbs;
    if (s === '[data-finish]') return bsceFinishes;
    if (s === '[data-shade-btn]') return bsceShades;
    if (s === 'img[data-cr-img]') return bsceImgs;
    return [];
  };
  const offerFilters = ['all', 'video', 'uiux', 'brand3d', 'social'].map((f) => makeEl('button', { offerFilter: f }));
  const offerCards = ['video', 'uiux', 'brand3d', 'social'].map((c) => makeEl('article', { offerCat: c }));
  const jumpBtns = [
    makeEl('button', { jumpMode: 'social' }),
    makeEl('button', { jumpMode: 'spatial', jumpArt: '2' }),
  ];
  const toolTiles = ['pr', 'ae', 'xd', 'ps', 'ai', 'bl'].map((k) => makeEl('button', { toolKey: k }));
  const mode3dBtns = ['88%', '50%', '10%'].map((s) => makeEl('button', { '3dSplit': s }));
  const stage3d = makeEl('div');
  const heroEl = makeEl('section');
  const storyStage = makeEl('div', { art: 'identity' });
  const cgiModeBtns = ['studio', 'explode', 'macro'].map((m) => makeEl('button', { mode: m }, { 'aria-pressed': String(m === 'studio') }));
  const cgiNodes = {
    '.bs-cgi-view': makeEl('div'),
    '.bs-cgi-error': makeEl('div'),
    '.bs-cgi-status': makeEl('span'),
    '[data-action="play"]': makeEl('button', { action: 'play' }, { 'aria-pressed': 'true' }),
    '[data-action="reset"]': makeEl('button', { action: 'reset' })
  };
  const cgiRoot = makeEl('div', { model: 'https://cdn.shopify.com/3d/models/b72419a00f509331/forma-product.glb' });
  cgiRoot.querySelector = (s) => cgiNodes[s] || null;
  cgiRoot.querySelectorAll = (s) => (s === '[data-mode]' ? cgiModeBtns : []);
  const bfScenes = ['0', '1', '2', '3'].map((idx) => {
    const g = makeEl('g', { scene: idx });
    const copy = makeEl('g');
    const art = makeEl('g');
    g.querySelector = (s) => (s === '[data-copy]' ? copy : s === '[data-art]' ? art : null);
    g._copy = copy;
    g._art = art;
    return g;
  });
  const bfClips = ['0', '3', '6', '9'].map((t) => makeEl('button', { seek: t }));
  const bfTypeClips = ['0.5', '3.5', '6.5', '9.5'].map((t) => makeEl('button', { seek: t }));
  const bfNodes = {
    '.bf-scrub': makeEl('input'),
    '[data-play]': makeEl('button'),
    '[data-loop]': makeEl('button', {}, { 'aria-pressed': 'true' }),
    '[data-reset]': makeEl('button'),
    '.bf-timeline': makeEl('div'),
    '[data-time]': makeEl('output'),
    '[data-scene-label]': makeEl('span')
  };
  const bfRoot = makeEl('div');
  bfRoot.querySelector = (s) => bfNodes[s] || null;
  bfRoot.querySelectorAll = (s) => {
    if (s === '[data-scene]') return bfScenes;
    if (s === '[data-clips] button') return bfClips;
    if (s === '[data-seek]') return [...bfClips, ...bfTypeClips];
    return [];
  };
  const biTabs = ['vector', 'pack', 'photo', 'social'].map((t) => makeEl('button', { tab: t }));
  const biTools = ['vector', 'pack', 'photo', 'social'].map((t) => makeEl('button', { tool: t }));
  const biSwatches = ['#466b55', '#a15d43', '#496b95'].map((c) => makeEl('button', { color: c }));
  const biScenes = ['vector', 'pack', 'photo', 'social'].map((s) => makeEl('g', { scene: s }));
  const biNodes = {
    '.bi-statustext': makeEl('span'),
    '.bi-desc': makeEl('small'),
    '.bi-property': makeEl('small'),
    '.bi-layers': makeEl('div'),
    '.bi-guidetoggle': makeEl('button'),
    '.bi-next': makeEl('button'),
    '.bi-range': makeEl('input'),
    '.bi-cliprect': makeEl('rect'),
    '.bi-divider': makeEl('line'),
    '.bi-knob': makeEl('circle'),
    '.bi-arrows': makeEl('path')
  };
  const biRoot = makeEl('div', { mode: 'vector', guides: 'on' });
  biRoot.classList.add('bs-identity');
  biRoot.querySelector = (s) => biNodes[s] || null;
  biRoot.querySelectorAll = (s) => {
    if (s === '[data-scene]') return biScenes;
    if (s === '[data-tab],[data-tool]') return [...biTabs, ...biTools];
    if (s === '[data-color]') return biSwatches;
    return [];
  };
  const storyBtns = ['identity', 'film', 'spatial'].map((k) => makeEl('button', { storyKey: k }));
  const beatBtns = ['0', '1', '2'].map((b) => makeEl('button', { crBeat: b }));
  const lpCards = [0, 1, 2].map(() => {
    const card = makeEl('article');
    const vp = makeEl('div');
    vp.clientHeight = 250;
    const img = makeEl('img');
    img.complete = true;
    img.naturalHeight = 7000;
    img.getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 1750, bottom: 1750 });
    vp.querySelector = (s) => (s === 'img' ? img : null);
    card.querySelector = (s) => (s === '.cr-lp-viewport' ? vp : null);
    card._lpImg = img;
    return card;
  });
  const labStage = makeEl('div');
  labStage.clientWidth = 360;
  labStage.scrollLeft = 0;
  labStage.scrollTo = ({ left }) => { labStage.scrollLeft = left; };
  labStage.getBoundingClientRect = () => ({ left: 0, top: 400, width: 1200, height: 456, bottom: 856 });
  const labPrev = makeEl('button');
  const labNext = makeEl('button');
  const labCount = makeEl('span');
  const labDots = [0, 1].map((i) => makeEl('button', { labDot: String(i) }, i === 0 ? { 'aria-current': 'true' } : {}));
  const labCards = [0, 1].map((i) => {
    const c = makeEl('div');
    c.offsetLeft = i * 260;
    c.offsetWidth = 240;
    const v = makeEl('video');
    v.play = () => { v.paused = false; return Promise.resolve(); };
    v.pause = () => { v.paused = true; };
    c._vid = v;
    return c;
  });

  const nodes = {};
  for (const s of [
    '#cr-tool-title', '#cr-tool-desc',
    '#cr-beat-label', '#cr-beat-copy', '#cr-beat-note'
  ]) {
    nodes[s] = makeEl();
  }
  const copyBtn = makeEl('button');
  const modal = makeEl('div');
  modal.querySelector = () => makeEl();

  const observerEntries = [];
  const MockIntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(target) { observerEntries.push({ cb: this.cb, target }); }
    unobserve() {}
  };
  let rafDepth = 0;
  const ctx = {
    window: {
      innerWidth: 1440,
      innerHeight: 900,
      isSecureContext: false,
      IntersectionObserver: MockIntersectionObserver,
      matchMedia: (q) => ({ matches: String(q).includes('pointer: fine') }),
      addEventListener() {},
      location: { protocol: 'https:', href: 'https://blueslag.com/creative/' }
    },
    document: {
      documentElement: { style: {}, classList: makeEl().classList },
      activeElement: null,
      body: makeEl(),
      getElementById(id) {
        if (id === 'creative-hero') return heroEl;
        if (id === 'cr-hero-card') return heroCard;
        if (id === 'cr-3d-stage') return stage3d;
        if (id === 'cr-lab-stage') return labStage;
        if (id === 'cr-lab-prev') return labPrev;
        if (id === 'cr-lab-next') return labNext;
        if (id === 'cr-lab-slide-count') return labCount;
        if (id === 'cr-story-stage') return storyStage;
        if (id === 'cr-copy-script') return copyBtn;
        if (id === 'contact-modal') return modal;
        return nodes[`#${id}`] || makeEl();
      },
      querySelector(sel) {
        if (sel === '.bs-identity') return biRoot;
        if (sel === '[data-bs-film]') return bfRoot;
        if (sel === '.bs-cgi:not([data-initialized])') return cgiRoot.dataset.initialized ? null : cgiRoot;
        return nodes[sel] || null;
      },
      querySelectorAll(sel) {
        if (sel === '.bsce:not([data-ready])') return heroCard.dataset.ready ? [] : [heroCard];
        if (sel === '[data-offer-filter]') return offerFilters;
        if (sel === '[data-offer-cat]') return offerCards;
        if (sel === '[data-jump-mode]') return jumpBtns;
        if (sel === '[data-tool-key]') return toolTiles;
        if (sel === '[data-3d-split]') return mode3dBtns;
        if (sel === '#cr-lab-stage .cr-creative-card') return labCards;
        if (sel === '#cr-lab-dots [data-lab-dot]') return labDots;
        if (sel === '[data-story-key]') return storyBtns;
        if (sel === '.cr-lp-card') return lpCards;
        if (sel === '[data-cr-beat]') return beatBtns;
        return [];
      },
      addEventListener() {},
      createElement(t) { return makeEl(t); }
    },
    navigator: {},
    IntersectionObserver: MockIntersectionObserver,
    Element: class {},
    Node: class {},
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    performance: { now: () => 0 },
    requestAnimationFrame: (fn) => {
      if (rafDepth > 2) return 0;
      rafDepth += 1;
      try { return fn(ctx.performance.now()); } finally { rafDepth -= 1; }
    },
    cancelAnimationFrame: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout,
    clearTimeout,
    URL, RegExp, Math, Date, String, Number, Boolean, Array, Object, JSON, Error, Promise
  };

  vm.runInNewContext(mainScript, ctx);
  observerEntries
    .filter(({ target }) => target === heroCard)
    .forEach(({ cb, target }) => cb([{ target, isIntersecting: true }]));

  // Hero interactive studio (.bsce): stages, hooks, storefront artwork, weekly calendar & What We Offer jump triggers
  assert.equal(bsceDayButtons.length, 7);
  assert.ok(bsceImgs.every((img) => /^data:image\/webp;base64,/.test(img.src)), 'real stills applied to data-cr-img');
  assert.equal(bsceViews[0].hidden, false);
  assert.equal(bsceViews[1].hidden, true);
  bsceHooks[1].dispatch('click');
  assert.equal(bsceHooks[1].getAttribute('aria-pressed'), 'true');
  assert.ok(bsceCaption.innerHTML.includes('forget you wear it.'));
  bsceModes[1].dispatch('click');
  assert.equal(bsceModes[1].getAttribute('aria-pressed'), 'true');
  assert.equal(bscePanels[1].hidden, false);
  assert.equal(bscePanels[0].hidden, true);
  assert.equal(bsceItems[1].classList.contains('is-open'), true);
  assert.equal(bsceAccs[1].getAttribute('aria-expanded'), 'true');
  assert.equal(bsceAccs[0].getAttribute('aria-expanded'), 'false');
  bsceThumbs[1].dispatch('click');
  assert.equal(bsceThumbs[1].getAttribute('aria-pressed'), 'true');
  assert.ok(bscePdpMain.src.startsWith('data:image/webp'));
  bsceFinishes[1].dispatch('click');
  assert.equal(bsceFinishLabel.textContent, 'Silver');
  bsceAtc.dispatch('click');
  assert.equal(bsceBagCount.textContent, '1');
  bsceArts[2].dispatch('click');
  assert.equal(bsceViews[2].hidden, false);
  assert.equal(bsceViews[0].hidden, true);
  assert.equal(bsceArtLabel.textContent, 'Brand guidelines · v2.1 · Identity');
  bsceArts[3].dispatch('click');
  assert.equal(bsceViews[3].hidden, false);
  bsceShades[1].dispatch('click');
  assert.equal(bsce3dVp.dataset.shade, 'wire');
  assert.ok(bsceShadeStatus.textContent.startsWith('Wireframe'));
  bsceAccs[2].dispatch('click');
  assert.equal(bscePanels[2].hidden, false);
  assert.equal(bsceItems[2].classList.contains('is-open'), true);
  bsceDayButtons[2].dispatch('click');
  assert.equal(bsceDayLabel.textContent, 'Wed · Story · 9:00 AM');
  assert.ok(bscePostImg.src.startsWith('data:image/webp'));
  bscePublishBtn.dispatch('click');
  assert.equal(bsceStatus.textContent, 'Published');
  assert.equal(bsceWeekSummary.textContent, '1 of 7 published');
  offerFilters[4].dispatch('click');
  assert.equal(offerCards[0].hidden, true);
  assert.equal(offerCards[3].hidden, false);
  jumpBtns[0].dispatch('click');
  assert.equal(bscePanels[2].hidden, false);
  jumpBtns[1].dispatch('click');
  assert.equal(bscePanels[1].hidden, false);
  assert.equal(bsceArts[2].getAttribute('aria-pressed'), 'true');
  assert.equal(bsceViews[2].hidden, false);

  // Hover tool dock icon onto Blender
  toolTiles[5].dispatch('mouseenter');
  assert.ok(nodes['#cr-tool-title'].textContent.includes('Blender'));
  assert.ok(nodes['#cr-tool-title'].textContent.includes('3D Modeling of Product'));

  // Test 3D wireframe split lens button + pointermove
  mode3dBtns[0].dispatch('click');
  assert.equal(stage3d.style.getPropertyValue('--split'), '88%');
  stage3d.dispatch('pointermove', { clientX: 200 });
  assert.equal(stage3d.style.getPropertyValue('--split'), '50.0%');

  // Verify scroll-spread showcase, mobile slider controls, and hover-play/pause on 9:16 cards
  assert.ok(Number(labStage.style.getPropertyValue('--lab-spread')) > 0.9, 'expected --lab-spread to open near 1 when stage is visible');
  labCards[0].dispatch('pointerenter', { pointerType: 'mouse' });
  assert.equal(labCards[0].classList.contains('is-playing'), true);
  assert.equal(labCards[0]._vid.paused, false);
  labCards[1].dispatch('pointerenter', { pointerType: 'mouse' });
  assert.equal(labCards[0].classList.contains('is-playing'), false);
  assert.equal(labCards[0]._vid.paused, true);
  assert.equal(labCards[1]._vid.paused, false);
  labNext.dispatch('click');
  assert.equal(labCount.textContent, '02 / 02');
  assert.equal(labDots[1].getAttribute('aria-current'), 'true');
  assert.equal(labDots[0].getAttribute('aria-current'), null);

  // Test Interactive Visual Identity studio (Chapter 01: .bs-identity)
  assert.equal(biRoot.dataset.mode, 'vector');
  biTabs[2].dispatch('click');
  assert.equal(biRoot.dataset.mode, 'photo');
  assert.ok(biNodes['.bi-statustext'].textContent.includes('Packshot retouch'));
  biNodes['.bi-range'].value = '75';
  biNodes['.bi-range'].dispatch('input', { target: biNodes['.bi-range'] });
  assert.equal(biNodes['.bi-cliprect'].getAttribute('width'), '270');
  biSwatches[1].dispatch('click');
  assert.equal(biRoot._styleProps['--brand'], '#a15d43');
  biNodes['.bi-guidetoggle'].dispatch('click', { currentTarget: biNodes['.bi-guidetoggle'] });
  assert.equal(biRoot.dataset.guides, 'off');
  biNodes['.bi-next'].dispatch('click');
  assert.equal(biRoot.dataset.mode, 'social');

  // Switch to Chapter 03 (.bs-cgi 3D Product Studio) and verify mode buttons, Play/Pause, Reset, and WebGL-free fallback
  assert.doesNotMatch(html, /class="cr-story-deliverables"/);
  assert.doesNotMatch(html, /id="cr-story-canvas"/);
  storyBtns[2].dispatch('mouseenter');
  assert.equal(storyStage.dataset.art, 'spatial');
  assert.ok(cgiNodes['.bs-cgi-error'].textContent.includes('3D preview unavailable'));
  cgiModeBtns[1].dispatch('click');
  assert.equal(cgiModeBtns[1].getAttribute('aria-pressed'), 'true');
  assert.equal(cgiNodes['.bs-cgi-status'].textContent, 'Demo product · Exploded components');
  cgiModeBtns[2].dispatch('click');
  assert.equal(cgiNodes['.bs-cgi-status'].textContent, 'Demo product · Macro detail');
  cgiNodes['[data-action="play"]'].dispatch('click');
  assert.equal(cgiNodes['[data-action="play"]'].textContent, 'Play');
  assert.equal(cgiNodes['[data-action="play"]'].getAttribute('aria-pressed'), 'false');
  cgiNodes['[data-action="reset"]'].dispatch('click');
  assert.equal(cgiModeBtns[0].getAttribute('aria-pressed'), 'true');
  assert.equal(cgiNodes['.bs-cgi-status'].textContent, 'Demo product · Studio orbit');
  assert.equal(cgiNodes['[data-action="play"]'].textContent, 'Pause');

  // Switch to Chapter 02 (.bs-film Motion Studio) and test seek, scrub, loop, reset, and pause on switch
  storyBtns[1].dispatch('click');
  assert.equal(storyStage.dataset.art, 'film');
  bfClips[3].dispatch('click');
  assert.equal(bfNodes['[data-time]'].textContent, '00:09 / 00:12');
  assert.equal(bfNodes['[data-scene-label]'].textContent, '04 / Launch title');
  assert.equal(bfClips[3].getAttribute('aria-pressed'), 'true');
  assert.equal(bfScenes[3].style.display, 'block');
  assert.equal(bfScenes[0].style.display, 'none');
  bfNodes['.bf-scrub'].value = '3.5';
  bfNodes['.bf-scrub'].dispatch('input');
  assert.equal(bfNodes['[data-scene-label]'].textContent, '02 / Brand purpose');
  bfNodes['[data-loop]'].dispatch('click');
  assert.equal(bfNodes['[data-loop]'].getAttribute('aria-pressed'), 'false');
  assert.equal(bfNodes['[data-loop]'].textContent, 'Loop: off');
  bfNodes['[data-reset]'].dispatch('click');
  assert.equal(bfNodes['[data-time]'].textContent, '00:00 / 00:12');
  storyBtns[0].dispatch('click');
  assert.equal(storyStage.dataset.art, 'identity');
  assert.equal(bfNodes['[data-play]'].textContent, '▶ Play');

  // Switch AI UGC script beat
  beatBtns[1].dispatch('click');
  assert.ok(nodes['#cr-beat-label'].textContent.includes('PROOF'));

  // Verify landing-page slow-scroll calibration sets exact GPU distance & duration
  assert.equal(lpCards[0]._lpImg._styleProps['--lp-scroll-end'], '-1500.0px');
  assert.equal(lpCards[0]._lpImg._styleProps['--lp-scroll-dur'], '13.04s');
});

const headerPages = [
  {
    file: 'blueslag-wingify-inspired.html',
    currentLabel: null,
    currentHref: null,
    currentMegaHead: null,
    companyHref: 'https://blueslag.com/company/',   // the Company page (blueslag-company.html)
    exploreHref: '#services',
    allServicesHref: '#service-showcase',
  },
  {
    file: 'Shopify.html',
    currentLabel: 'Shopify',
    currentHref: '#sh-hero',
    currentMegaHead: 'Commerce',
    companyHref: 'https://blueslag.com/company/',   // the Company page (blueslag-company.html)
    exploreHref: 'https://blueslag.com/#services',
    allServicesHref: 'https://blueslag.com/#service-showcase',
  },
  {
    file: 'Creative.html',
    currentLabel: 'Creative &amp; UGC',
    currentHref: '#creative-hero',
    currentMegaHead: 'Creative &amp; UGC',
    companyHref: 'https://blueslag.com/company/',   // the Company page (blueslag-company.html)
    exploreHref: 'https://blueslag.com/#services',
    allServicesHref: 'https://blueslag.com/#service-showcase',
  },
  {
    file: 'Experiment.html',
    currentLabel: 'Experiment',
    currentHref: '#exp-hero',
    currentMegaHead: 'Experimentation',
    companyHref: 'https://blueslag.com/company/',   // the Company page (blueslag-company.html)
    exploreHref: 'https://blueslag.com/#services',
    allServicesHref: 'https://blueslag.com/#service-showcase',
  },
  {
    file: 'blueslag-performance-marketing.html',
    currentLabel: 'Performance',
    currentHref: '#bsp-top',
    currentMegaHead: 'Performance Growth',
    companyHref: 'https://blueslag.com/company/',   // the Company page (blueslag-company.html)
    exploreHref: 'https://blueslag.com/#services',
    allServicesHref: 'https://blueslag.com/#service-showcase',
  },
];

function stripStylesAndScripts(source) {
  return source
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '');
}

function getHeaderBlock(markupOnly) {
  const match = markupOnly.match(/<header\b[^>]*>[\s\S]*?<\/header>/i);
  assert.ok(match, 'expected a <header> block');
  return match[0];
}

test('All pages share the home page header (mega menu, Case Studies link, CTAs, 1120px responsive contract) and footer links', () => {
  const expectedTopOrder = ['Creative &amp; UGC', 'Performance', 'Experiment', 'Shopify', 'Case Studies', 'Company'];
  const expectedPillars = {
    Shopify: 'https://blueslag.com/development/',
    'Creative &amp; UGC': 'https://blueslag.com/creative/',
    'Case Studies': 'https://blueslag.com/case-studies/',
    Experiment: 'https://blueslag.com/experiment/',
    Performance: 'https://blueslag.com/performance/',
  };
  const expectedColumns = [
    'Creative &amp; UGC',
    'Performance Growth',
    'Experimentation',
    'Analytics',
    'Commerce',
    'Store Maintenance',
  ];

  for (const page of headerPages) {
    const source = readFileSync(new URL(`../${page.file}`, import.meta.url), 'utf8');
    const markupOnly = stripStylesAndScripts(source);
    const header = getHeaderBlock(markupOnly);

    assert.match(header, /<a class="brand" href="https:\/\/blueslag\.com\/" aria-label="Blueslag home">/, `${page.file}: brand home link`);
    assert.match(header, /cropped-cropped-Bluslag-Orignal-black-1\.png/, `${page.file}: common brand logo`);
    assert.match(header, /<button type="button" aria-expanded="false">Expertise<\/button>/, `${page.file}: Expertise trigger`);

    if (page.currentLabel) {
      assert.match(header, /<div class="navdrop is-current">/, `${page.file}: active Expertise pill`);
    } else {
      assert.match(header, /<div class="navdrop">/, `${page.file}: non-current Expertise pill on home`);
    }

    const megaBodyStart = header.indexOf('<div class="mega-body">');
    const megaFootStart = header.indexOf('<div class="mega-foot">');
    const mobileActionsStart = header.indexOf('<div class="mobile-nav-actions">');
    assert.ok(megaBodyStart !== -1 && megaFootStart > megaBodyStart && mobileActionsStart > megaFootStart, `${page.file}: expected mega-body -> mega-foot -> mobile-nav-actions order`);

    const megaHeadMatches = [...header.slice(megaBodyStart, megaFootStart).matchAll(/<(?:a|span) class="(?:mega-head|mega-head-link)"[^>]*>([\s\S]*?)<\/(?:a|span)>/gi)]
      .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    assert.deepEqual(megaHeadMatches, expectedColumns, `${page.file}: expected 6 mega-menu columns`);
    assert.match(header.slice(megaBodyStart, megaFootStart), /Go With Flow/, `${page.file}: Go With Flow mega-feature card`);

    assert.ok(header.slice(megaFootStart, mobileActionsStart).includes(`<a href="${page.allServicesHref}">All services</a>`), `${page.file}: All services link in mega-foot`);

    // Extract top-level desktop links placed after the closing </div></div></div> of .dropdown/.navdrop
    const navStart = header.indexOf('<nav class="navlinks"');
    assert.ok(navStart !== -1 && navStart < mobileActionsStart, `${page.file}: expected <nav class="navlinks">`);
    const navdropSection = header.slice(navStart, mobileActionsStart);
    const megaFootClose = navdropSection.indexOf('</div>', navdropSection.indexOf('</div>', navdropSection.indexOf('<div class="mega-foot">')) + 6);
    const afterDropdown = navdropSection.slice(megaFootClose);
    const topLinks = [...afterDropdown.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({
      attrs: m[1],
      text: m[2].replace(/\s+/g, ' ').trim(),
    }));
    assert.deepEqual(
      topLinks.map((link) => link.text),
      expectedTopOrder,
      `${page.file}: expected exact top-bar link order`
    );

    for (const link of topLinks) {
      if (link.text === 'Company') {
        assert.match(link.attrs, new RegExp(`href="${page.companyHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`), `${page.file}: drawer Company href`);
        continue;
      }
      if (link.text === page.currentLabel) {
        assert.match(link.attrs, new RegExp(`href="${page.currentHref}"`), `${page.file}: current top link href`);
        assert.match(link.attrs, /aria-current="page"/, `${page.file}: current top link aria-current`);
      } else {
        assert.match(link.attrs, new RegExp(`href="${expectedPillars[link.text]}"`), `${page.file}: ${link.text} pillar href`);
        assert.doesNotMatch(link.attrs, /aria-current="page"/, `${page.file}: non-current top link should not have aria-current`);
      }
    }

    if (page.currentMegaHead) {
      const megaHeadRegex = new RegExp(`<a class="mega-head-link" href="${page.currentHref}" aria-current="page">[\\s\\S]*?${page.currentMegaHead}[\\s\\S]*?<\\/a>`);
      assert.match(header, megaHeadRegex, `${page.file}: matching active mega-head-link`);
    }

    const navActions = header.slice(header.indexOf('<div class="nav-actions">'));
    assert.ok(navActions.includes(`<a class="nav-company-link" href="${page.companyHref}">Company</a>`), `${page.file}: nav-actions Company link`);
    assert.ok(navActions.includes('<a class="nav-company-link" href="https://blueslag.com/case-studies/">Case Studies</a>'), `${page.file}: nav-actions Case Studies link`);
    assert.match(markupOnly, /<div class="footer-col">\s*<b>Explore<\/b>\s*<a href="https:\/\/blueslag\.com\/">Home<\/a>\s*<a href="https:\/\/blueslag\.com\/case-studies\/">Case Studies<\/a>\s*<a href="https:\/\/blueslag\.com\/go-with-flow\/">Go With Flow<\/a>/, `${page.file}: footer Explore links Home, Case Studies, Go With Flow`);
    assert.match(navActions, /<button type="button" class="btn" data-contact-popup-trigger[^>]*>[\s\S]*?Let's talk/, `${page.file}: nav-actions Let's talk trigger`);
    assert.ok(!header.includes('Explore services'), `${page.file}: header has no Explore services button`);

    assert.match(
      markupOnly,
      /<div class="mobile-sticky-cta"[\s\S]*?<button type="button" class="mobile-sticky-btn" data-contact-popup-trigger[\s\S]*?<span>Let's talk<\/span>/,
      `${page.file}: unified mobile sticky Let's talk CTA`
    );

    assert.ok(source.includes('max-width: 1120px') || source.includes('max-width:1120px'), `${page.file}: 1120px CSS mobile breakpoint`);
    assert.ok(source.includes('min-width: 1121px') || source.includes('min-width:1121px'), `${page.file}: 1121px desktop JS media query`);
    assert.ok(source.includes('1220px'), `${page.file}: 1220px compact desktop nav rule`);

    const unresolved = [...markupOnly.matchAll(/href="#([^"]+)"/gi)]
      .map((m) => m[1])
      .filter((id) => !markupOnly.includes(`id="${id}"`) && !markupOnly.includes(`id='${id}'`));
    assert.deepEqual(unresolved, [], `${page.file}: expected zero unresolved local #hash links`);
  }
});

test('Shopify.html has balanced structural HTML tags, zero duplicate IDs, and valid inline scripts', () => {
  const shopifyHtml = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const markupOnly = stripStylesAndScripts(shopifyHtml);

  const ids = [...markupOnly.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert.deepEqual(duplicates, [], 'Shopify.html should have no duplicate element IDs');

  for (const tag of ['header', 'nav', 'main', 'section', 'footer', 'button', 'a', 'div', 'ul', 'li', 'aside']) {
    const opens = (markupOnly.match(new RegExp(`<${tag}\\b`, 'gi')) || []).length;
    const closes = (markupOnly.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
    assert.equal(opens, closes, `Shopify.html <${tag}> open/close count mismatch`);
  }

  const inlineScripts = [...shopifyHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  assert.ok(inlineScripts.length > 0, 'expected inline scripts in Shopify.html');
  for (const [index, code] of inlineScripts.entries()) {
    assert.doesNotThrow(() => new vm.Script(code, { filename: `Shopify-inline-${index}.js` }));
  }

  const expectedFeatures = [
    'uiux', 'reels', 'instafeed', 'banners', 'usps', 'pdp', 'upsell', 'stories',
    'checkout', 'offers', 'pincode', 'content', 'welcome', 'reviews', 'sticky', 'more'
  ];
  for (const key of expectedFeatures) {
    assert.match(markupOnly, new RegExp(`data-feat-key="${key}"`), `Shopify.html missing feature button ${key}`);
  }
  assert.match(markupOnly, /class="sh-showcase-layout"/);
  assert.match(markupOnly, /id="sh-preview-canvas"/);
  assert.match(markupOnly, /id="sh-feat-dev"[^>]*class="bs-dev"|class="bs-dev"[^>]*id="sh-feat-dev"/);
  assert.match(markupOnly, /id="sh-feat-custom"[^>]*hidden/);
  assert.doesNotMatch(shopifyHtml, /sh-sim-shell|id="sh-hero-sim"/, 'Shopify.html should remove dead .sh-sim-shell markup');
});

test('Shopify reviews capability renders an accessible rating breakdown and filterable verified review', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const reviewsStart = html.indexOf('reviews: {');
  const stickyStart = html.indexOf('sticky: {', reviewsStart);
  assert.ok(reviewsStart !== -1 && stickyStart > reviewsStart, 'expected reviews capability before sticky ATC');

  const reviews = html.slice(reviewsStart, stickyStart);
  assert.match(reviews, /class="sh-sp-reviews"/);
  assert.match(reviews, /aria-label="Rating breakdown"/);
  assert.equal((reviews.match(/class="sh-sp-reviews-row"/g) || []).length, 5, 'expected a complete 5-to-1-star distribution');
  assert.match(reviews, /data-sp-rev-count/);
  assert.match(reviews, /data-sp-rev-media/);
  assert.match(reviews, /data-sp-rev="[^"]+"[^>]*data-sp-rev-count-value="[^"]+"[^>]*data-sp-rev-has-media="true"/);
  assert.match(reviews, /class="sh-sp-review-card"/);
  assert.match(reviews, /Verified buyer/);
  assert.match(html, /key === 'spRev'[\s\S]*?data-sp-rev-count[\s\S]*?data-sp-rev-media[\s\S]*?revHasMedia/);
});

test('Shopify custom-scope capability switches between four realistic native module previews', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const moreStart = html.indexOf('more: {');
  const metaEnd = html.indexOf('let activeCapCat', moreStart);
  assert.ok(moreStart !== -1 && metaEnd > moreStart, 'expected custom-scope capability metadata');

  const customScope = html.slice(moreStart, metaEnd);
  assert.match(customScope, /class="sh-sp-modules"/);
  assert.equal((customScope.match(/class="sh-sp-module-tab(?:\s|")/g) || []).length, 4, 'expected four selectable custom modules');
  for (const label of ['Bundle builder', 'Subscriptions', 'Size guide', 'B2B pricing']) {
    assert.match(customScope, new RegExp(`>${label}<`, 'i'));
  }
  assert.match(customScope, /data-sp-mod-title/);
  assert.match(customScope, /data-sp-mod-metric/);
  assert.match(customScope, /data-sp-mod-steps/);
  assert.match(customScope, /data-sp-mod-title-value="[^"]+"[^>]*data-sp-mod-metric-value="[^"]+"[^>]*data-sp-mod-steps-value="[^"]+"/);
  assert.match(html, /key === 'spMod'[\s\S]*?data-sp-mod-title[\s\S]*?data-sp-mod-metric[\s\S]*?data-sp-mod-steps/);
});

test('Shopify pincode capability validates six digits and presents delivery, dispatch, and COD states', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const pincodeStart = html.indexOf('pincode: {');
  const contentStart = html.indexOf('content: {', pincodeStart);
  assert.ok(pincodeStart !== -1 && contentStart > pincodeStart, 'expected pincode capability before product content');

  const pincode = html.slice(pincodeStart, contentStart);
  assert.match(pincode, /class="sh-sp-pin"/);
  assert.match(pincode, /data-sp-pin-input[^>]*inputmode="numeric"[^>]*maxlength="6"/);
  assert.match(pincode, /data-sp-pin-check/);
  assert.equal((pincode.match(/data-sp-pin-sample=/g) || []).length, 3, 'expected three sample serviceability checks');
  assert.match(pincode, /data-sp-pin-place/);
  assert.match(pincode, /data-sp-pin-eta/);
  assert.match(pincode, /data-sp-pin-dispatch/);
  assert.match(pincode, /data-sp-pin-cod/);
  assert.match(html, /const syncPincodePreview[\s\S]*?\^\\d\{6\}\$[\s\S]*?Enter a valid 6-digit pincode/);
  assert.match(html, /dataset\.spPinCheck[\s\S]*?syncPincodePreview/);
});

test('Shopify welcome-offer capability provides reveal, copy, apply, and dismiss states without a blocking popup', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const welcomeStart = html.indexOf('welcome: {');
  const reviewsStart = html.indexOf('reviews: {', welcomeStart);
  assert.ok(welcomeStart !== -1 && reviewsStart > welcomeStart, 'expected welcome offer before reviews');

  const welcome = html.slice(welcomeStart, reviewsStart);
  assert.match(welcome, /class="sh-sp-welcome"/);
  assert.match(welcome, /data-sp-welcome-toggle[^>]*aria-expanded="true"/);
  assert.match(welcome, /data-sp-welcome-card/);
  assert.match(welcome, /data-sp-welcome-code/);
  assert.match(welcome, /data-sp-welcome-copy/);
  assert.match(welcome, /data-sp-welcome-apply/);
  assert.match(welcome, /data-sp-welcome-dismiss/);
  assert.match(welcome, /data-sp-welcome-status[^>]*aria-live="polite"/);
  assert.match(welcome, /Offer terms apply/);
  assert.match(html, /dataset\.spWelcomeApply[\s\S]*?WELCOME10 Applied[\s\S]*?dataset\.spWelcomeCopy[\s\S]*?dataset\.spWelcomeToggle/);
});

test('Shopify product-page stories use four real vertical reels with tappable video story switching', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const storiesStart = html.indexOf('stories: (() => {');
  const checkoutStart = html.indexOf('checkout: {', storiesStart);
  assert.ok(storiesStart !== -1 && checkoutStart > storiesStart, 'expected reel-backed stories before checkout');

  const stories = html.slice(storiesStart, checkoutStart);
  assert.match(stories, /class="sh-sp-story-viewer"/);
  assert.equal((stories.match(/class="sh-sp-story-btn/g) || []).length, 4, 'expected four tappable story bubbles');
  assert.equal((stories.match(/data-sp-story-slide=/g) || []).length, 4, 'expected four reel story slides');
  for (const video of [
    '260ab1fd724d45f3b0d19b13049bcf8c.mp4',
    '3a203e5b8ae64fb78c800a2330a20772.mp4',
    'a7adc4fbf4154c2789e8538ed3b6bdeb.mp4',
    '64981848518b47c4bf3ded34d80b676c.mp4',
  ]) {
    assert.ok((stories.match(new RegExp(video, 'g')) || []).length >= 2, `story should use ${video} for its bubble and viewer`);
  }
  for (const [, attrs] of stories.matchAll(/<video\b([^>]*)class="[^"]*sh-sp-story-video[^"]*"([^>]*)>/g)) {
    assert.match(attrs, /\bmuted\b/);
    assert.match(attrs, /\bplaysinline\b/);
    assert.doesNotMatch(attrs, /\bautoplay\b/);
  }
  assert.match(html, /key === 'spStory'[\s\S]*?data-sp-story-slide[\s\S]*?playSnippetVideo/);
});

test('All pages use canonical development and creative URLs with zero broken links or un-iconed hero CRO cards', () => {
  const allFiles = [
    'blueslag-wingify-inspired.html',
    'Shopify.html',
    'Creative.html',
    'Experiment.html',
    'blueslag-performance-marketing.html',
  ];

  for (const file of allFiles) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /blueslag\.com\/shopify\//i, `${file}: must not contain old /shopify/ URL`);
    if (file !== 'Shopify.html') {
      assert.match(html, /https:\/\/blueslag\.com\/development\//, `${file}: expected canonical /development/ link`);
    }
    if (file !== 'Creative.html') {
      assert.match(html, /https:\/\/blueslag\.com\/creative\//, `${file}: expected canonical /creative/ link`);
    }
  }

  const shopifyHtml = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  assert.doesNotMatch(shopifyHtml, /18_42_25\.png/, 'Shopify.html must not contain broken Nutrafab 404 image');
  assert.doesNotMatch(shopifyHtml, /src="(?:hero-creative-packshot|cgi-product-render)\.webp"/, 'Shopify.html must not use broken bare .webp filenames');
  assert.match(shopifyHtml, /#blueslag-hero \.bh-explainer-icon svg[\s\S]*stroke:\s*currentColor/, 'Shopify.html: .bh-explainer-icon svg must render visible strokes');

  const heroStart = shopifyHtml.indexOf('<section id="blueslag-hero"');
  const heroEnd = shopifyHtml.indexOf('<script>', heroStart);
  const heroHtml = shopifyHtml.slice(heroStart, heroEnd);
  assert.ok(heroHtml.length > 500, 'expected #blueslag-hero markup');

  for (const scene of ['product', 'reels', 'reviews', 'upsells', 'checkout']) {
    assert.match(heroHtml, new RegExp(`data-photo-scene="${scene}"[^>]*>[\\s\\S]*?<svg\\b`), `missing photo dock SVG icon for ${scene}`);
    assert.match(heroHtml, new RegExp(`data-scene-btn="${scene}"[^>]*>[\\s\\S]*?<svg\\b`), `missing hero tab SVG icon for ${scene}`);
    if (scene !== 'product') {
      assert.match(heroHtml, new RegExp(`data-for="${scene}"[^>]*>[\\s\\S]*?<svg\\b`), `missing floating snippet SVG icon for ${scene}`);
    }
  }
  assert.doesNotMatch(heroHtml, />◌<\/span>/, 'upsell card should use vector packshot icon rather than placeholder glyph');

  const homeHtml = readFileSync(new URL('../blueslag-wingify-inspired.html', import.meta.url), 'utf8');
  assert.match(homeHtml, /\.hero:before\s*\{[\s\S]*background-image:[\s\S]*linear-gradient\(to right,[\s\S]*linear-gradient\(to bottom,[\s\S]*background-size:\s*56px 56px/, 'blueslag-wingify-inspired.html should render fine square grid over #F7F3EB Ecosystem Hero');
});

test('Shopify.html embeds interactive .bs-cro Forma widget inside #sh-pdp-lab container without breaking #sh-checkout', () => {
  const html = readFileSync(new URL('../Shopify.html', import.meta.url), 'utf8');
  const pdpStart = html.indexOf('<section class="section sh-pdp-section" id="sh-pdp-lab"');
  const coStart = html.indexOf('<section class="section sh-co-section" id="sh-checkout"');
  assert.ok(pdpStart !== -1 && coStart > pdpStart, 'expected #sh-pdp-lab before #sh-checkout');

  const pdpSection = html.slice(pdpStart, coStart);
  assert.match(pdpSection, /<div class="sh-pdp-cro-frame sh-reveal">\s*<div class="bs-cro" data-bs-cro>/);
  assert.match(pdpSection, /Test the Product Page, Stories, Pincode, Offers &amp; Sticky ATC live\./);
  assert.match(pdpSection, /<button[^>]*class="bs-offer" data-action="offer"/);
  assert.match(pdpSection, /<div class="bs-stories"[\s\S]*data-story="0"[\s\S]*data-story="1"[\s\S]*data-story="2"[\s\S]*data-story="3"/);
  assert.match(pdpSection, /data-story="1"[^>]*aria-label="Close-up"/);
  assert.match(pdpSection, /<div class="bs-choices"[\s\S]*data-pack="0"[\s\S]*data-pack="1"[\s\S]*data-pack="2"/);
  assert.match(pdpSection, /<button[^>]*class="bs-green bs-inlineatc bs-full" data-action="add"/);
  assert.match(pdpSection, /data-pin-input[\s\S]*data-pin-status[\s\S]*data-pin="560001"/);
  assert.match(pdpSection, /data-rev="all"[\s\S]*data-rev="photos"[\s\S]*data-rev="repeat"/);
  assert.match(pdpSection, /<div class="bs-bottom">[\s\S]*data-bottom-title[\s\S]*data-action="add"/);
  assert.match(pdpSection, /data-cart-overlay hidden[\s\S]*<div class="bs-drawer"[\s\S]*data-checkout hidden/);
  assert.match(pdpSection, /data-reel-overlay hidden[\s\S]*<div class="bs-reelmodal"/);

  const pdpMarkup = stripStylesAndScripts(pdpSection);
  const bareCroBtns = [...pdpMarkup.matchAll(/<button(?![^>]*\btype=["']button["'])[^>]*>/gi)];
  assert.equal(bareCroBtns.length, 0, 'all buttons inside #sh-pdp-lab .bs-cro should explicitly declare type="button"');
  assert.doesNotMatch(pdpMarkup, /sh-pdp-shell|sh-welcome-toggle|sh-pdp-img|sh-sticky-add/);
  assert.doesNotMatch(pdpSection, /\.bs-cro\s+\.bs-main\s*\{[^}]*overscroll-behavior:\s*contain/i, '.bs-cro .bs-main should allow scroll chaining to the main page once scrolled fully');
  assert.match(pdpSection, /\.bs-cro\s+\.bs-main\s*\{[^}]*overscroll-behavior:\s*auto/i, '.bs-cro .bs-main should use overscroll-behavior: auto');
  assert.match(html, /id="sh-cart-drawer"[\s\S]*id="sh-ship-msg"[\s\S]*id="sh-qty-inc"[\s\S]*id="sh-bogo-btn"[\s\S]*id="sh-co-welcome"[\s\S]*id="sh-upsell-toggle"[\s\S]*id="sh-co-submit"[\s\S]*id="sh-co-status"/);
  assert.doesNotMatch(html, /id="sh-instafeed"|sh-insta-grid|Shop the Look · Zero Slow External Widget Scripts|#sh-instafeed/);
  const reelsStart = html.indexOf('<section class="section sh-media-section" id="sh-reels"');
  const buildsStart = html.indexOf('<section class="section sh-builds-section" id="sh-builds"');
  assert.ok(reelsStart !== -1 && buildsStart > reelsStart, 'expected #sh-reels before #sh-builds');
  const reelsSection = html.slice(reelsStart, buildsStart);
  assert.equal((reelsSection.match(/class="sh-creative-card\b/g) || []).length, 8, 'expected 8 shoppable reel cards in #sh-reels');
  assert.equal((reelsSection.match(/data-lab-dot="/g) || []).length, 8, 'expected 8 slider dots in #sh-reels');
  assert.match(reelsSection, /id="sh-lab-stage"/);
  assert.match(reelsSection, /id="sh-lab-prev"[\s\S]*?id="sh-lab-dots"[\s\S]*?id="sh-lab-slide-count"[\s\S]*?id="sh-lab-next"/);
  assert.match(reelsSection, /class="sh-lab-badge"/);
  for (const [, attrs] of reelsSection.matchAll(/<video\b([^>]*)class="sh-ad-video"([^>]*)>/g)) {
    assert.match(attrs, /\bmuted\b/);
    assert.doesNotMatch(attrs, /\bautoplay\b/);
  }
  assert.match(html, /const updateLabSpread\s*=\s*\(\)\s*=>\s*\{[\s\S]*?sh-lab-stage|getElementById\('sh-lab-stage'\)[\s\S]*?setProperty\('--lab-spread'/);
  assert.match(html, /@media \(max-width:\s*800px\)[\s\S]*?\.sh-lab-stage\s*\{[^}]*overflow-x:\s*auto;\s*scroll-snap-type:\s*x mandatory/);

  const capScriptStart = html.indexOf('reels: (() => {');
  const capScriptEnd = html.indexOf('instafeed: (() => {', capScriptStart);
  const bannersStart = html.indexOf('banners: {', capScriptEnd);
  assert.ok(capScriptStart !== -1 && capScriptEnd > capScriptStart && bannersStart > capScriptEnd, 'expected reels and instafeed snippets in featureMeta');
  const reelsSnippetBlock = html.slice(capScriptStart, capScriptEnd);
  for (const vidId of [
    '260ab1fd724d45f3b0d19b13049bcf8c.mp4',
    '3a203e5b8ae64fb78c800a2330a20772.mp4',
    'a7adc4fbf4154c2789e8538ed3b6bdeb.mp4',
    '64981848518b47c4bf3ded34d80b676c.mp4',
  ]) {
    assert.ok(reelsSnippetBlock.includes(vidId), `reels capability snippet should embed original reel ${vidId}`);
  }
  assert.match(reelsSnippetBlock, /class="sh-sp-grid4"/);
  assert.match(reelsSnippetBlock, /class="sh-sp-reel-video"/);
  assert.match(reelsSnippetBlock, /data-sp-reel-sound/);
  assert.match(reelsSnippetBlock, /data-sp-add-bag/);

  const instaSnippetBlock = html.slice(capScriptEnd, bannersStart);
  assert.match(html, /\.sh-sp-insta-grid\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(instaSnippetBlock, /jumpHref:\s*'#sh-reels'/);
  assert.equal((instaSnippetBlock.match(/data:image\/webp;base64,/g) || []).length, 4, 'instafeed snippet should embed 4 inline WebP posts');
  assert.match(instaSnippetBlock, /class="sh-sp-insta-grid"/);
  assert.doesNotMatch(instaSnippetBlock, /packshotSvg|fbcdn\.net|__IG_POST_/);
  for (const postBrand of ['Amose', 'Poshtik', 'Shoparo', 'Unique']) {
    assert.ok(instaSnippetBlock.includes(postBrand), `instafeed snippet should include Instagram creative ${postBrand}`);
  }
  const devStart = html.indexOf('id="sh-feat-dev"');
  const devEnd = html.indexOf('id="sh-feat-custom"', devStart);
  assert.ok(devStart !== -1 && devEnd > devStart, 'expected #sh-feat-dev before #sh-feat-custom');
  const devBlock = html.slice(devStart, devEnd);
  assert.match(devBlock, /https:\/\/cdn\.shopify\.com\/s\/files\/1\/0562\/5525\/0526\/files\/rayva-shopify-editor\.webp\?v=1796293674/);
  assert.match(devBlock, /class="bs-dev-editor-img"/);

  const uspsStart = html.indexOf('usps: {', bannersStart);
  assert.ok(uspsStart > bannersStart, 'expected usps snippet after banners');
  const bannersBlock = html.slice(bannersStart, uspsStart);
  assert.match(bannersBlock, /https:\/\/www\.poshtik\.in\/cdn\/shop\/files\/YOUR_FOOD\._YOUR_MIX\._FRESHLY_MADE\._3\.webp\?v=1788346965/);
  assert.match(bannersBlock, /class="sh-sp-banner-stage"/);
  assert.doesNotMatch(bannersBlock, /packshotSvg|Winter Barrier Kit/);
});
