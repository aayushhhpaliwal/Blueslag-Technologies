import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Pages are scoped for Elementor: every selector starts with :is(#<page>,#<portal>).
// Assertions read the CSS as authored, so the prefix is removed and the scoped root rule
// (which used to be :root / html / body) reads as :root.
const descope = (src) => src
  .replace(/:is\(#[\w-]+,#[\w-]+-portal\)(?=\s*\{)/g, ':root')
  .replace(/:is\(#[\w-]+,#[\w-]+-portal\)\s?/g, '');
const html = descope(readFileSync(new URL('../blueslag-performance-marketing.html', import.meta.url), 'utf8'));

test('performance page uses the Blueslag landing-page header, typography, and footer language', () => {
  assert.match(html, /--heading-hero:\s*clamp\(3\.25rem,\s*7vw,\s*7\.3rem\)/);
  assert.match(html, /--heading-section:\s*clamp\(1\.95rem,\s*3vw,\s*3\.25rem\)/);
  assert.match(html, /font:\s*16px\/1\.6\s+'DM Sans'/);
  assert.match(html, /<header class="nav performance-nav">/);
  assert.match(html, /class="nav-inner bsp-wrap"/);
  assert.match(html, /cropped-cropped-Bluslag-Orignal-black-1\.png/);
  assert.match(html, /<footer class="footer">/);
  assert.match(html, /Creativity, performance and technology[^<]*working better together\./);
  assert.match(html, /Designed for what's next\./);
  assert.match(html, /class="navdrop is-current"/);
  assert.match(html, /class="dropdown mega-dropdown"/);
  assert.match(html, /class="mega-cols"/);
  assert.match(html, /class="nav-company-link"/);
  assert.match(html, /class="mobile-nav-actions"/);
  assert.match(html, /class="mobile-sticky-cta"/);
  assert.match(html, /id="contact-modal"/);
  assert.match(html, /class="mega-feature"/);
  assert.match(html, /Go With Flow/);
  assert.match(html, /class="mega-foot"/);
  for (const col of ['Experimentation', 'Analytics', 'Commerce', 'Creative &amp; UGC', 'Performance Growth', 'Store Maintenance']) {
    assert.ok(html.includes(col), `missing mega menu category: ${col}`);
  }
  // 3 header/sticky/CTA triggers + "Plan my UGC campaign" in the UGC Ad Testing Lab (#ugc-lab)
  assert.equal((html.match(/data-contact-popup-trigger aria-haspopup="dialog" aria-controls="contact-modal"/g) ?? []).length, 4);
  assert.match(html, /https:\/\/formsubmit\.co\/ajax\/blueslagtech@gmail\.com/);
  assert.match(html, /<b>Expertise<\/b>/);
  assert.match(html, /<b>Explore<\/b>/);
  assert.match(html, /<b>Get in touch<\/b>/);
  for (const footLink of ['Shopify Development', 'CRO &amp; UX', 'Performance Marketing', 'All services', 'Home', 'Case Studies', 'Go With Flow', 'Solutions', 'Experimentation', 'Why Blueslag', 'Blueslag\.com', 'Contact us']) {
    assert.ok(html.includes(footLink), `missing wingify footer link: ${footLink}`);
  }
  assert.doesNotMatch(html, /\.bsp-page\{[^}]*\boverflow:hidden\b/);
  // Scoped for Elementor: hidden became clip on the page root so the sticky header keeps working
  assert.match(html, /\.bsp-page\{[^}]*overflow-x:clip/);
  assert.doesNotMatch(html, /\.bsp-page\{[^}]*overflow-x:hidden/);
});

test('storytelling journey is explicit, connected, and motion-safe', () => {
  for (const chapter of ['DIAGNOSE', 'EXPERIMENT', 'STRUCTURE', 'SCALE', 'COMPOUND']) {
    assert.ok(html.includes(chapter), `missing story chapter ${chapter}`);
  }
  assert.match(html, /class="bsp-story-rail"/);
  assert.match(html, /class="bsp-story-progress"/);
  assert.match(html, /data-story-chapter/);
  assert.match(html, /requestAnimationFrame\(updateStory\)/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /\.bsp-reveal[^}]*opacity:\s*1\s*!important/);
});

test('icons and visual elements expose interactive motion without excluding keyboard users', () => {
  assert.match(html, /data-interactive-card/);
  assert.match(html, /\.bsp-interactive-icon:hover/);
  assert.match(html, /\.bsp-interactive-icon:focus-visible/);
  assert.match(html, /pointermove/);
  assert.match(html, /pointerleave/);
  assert.match(html, /tabindex="0"/);
  assert.match(html, /\.is-tilting/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
});

test('creative reel cards use the requested Shopify videos in a 9:16 presentation', () => {
  const sources = [
    'bc3c8fcd164e4bc698e41f1320677976.mp4',
    '61af9632f7944bdc84d7cfb7dc8fef8f.mp4',
    '0591fc5384764c30a3187f1fb9b899a2.mp4',
    'a5a1f39d0b5f48269f9d7b523b62be14.mp4',
    'c5f76f14dca141aea30224d902e61e99.mp4',
    '98d3de0d6c864a4582706d98bde0944e.mp4',
    '1cba37cfbc6243b38253971b7973955e.mp4'
  ];
  for (const source of sources) assert.ok(html.includes(source), `missing reel video ${source}`);
  assert.equal((html.match(/class="bsp-ad-video"/g) ?? []).length, 8);
  assert.match(html, /\.bsp-ad-picture\s*\{[^}]*aspect-ratio:\s*9\s*\/\s*16/);
  assert.match(html, /\.bsp-ad-video\s*\{[^}]*object-fit:\s*cover/);
  for (const [, attrs] of html.matchAll(/<video\b([^>]*)class="bsp-ad-video"([^>]*)>/g)) {
    assert.match(attrs, /\bmuted\b/);
    assert.doesNotMatch(attrs, /\bautoplay\b/);
  }
  assert.equal((html.match(/<div class="bsp-creative-card" tabindex="0"><div class="bsp-ad-picture"><video\b[^>]*loop[^>]*muted[^>]*playsinline/g) ?? []).length, 8);
  assert.match(html, /\.bsp-creative-card\{[^}]*aspect-ratio:9\/16/);
  assert.match(html, /@media \(max-width:800px\)[\s\S]*?\.bsp-creative-card\{[^}]*height:auto;aspect-ratio:9\/16/);
  assert.match(html, /const playLabVideo=\(card\)=>\{/);
  assert.match(html, /const pauseLabVideo=\(card\)=>\{/);
  assert.match(
    html,
    /<div class="bsp-creative-card"[^>]*><div class="bsp-ad-picture"><video[^>]*><source src="https:\/\/cdn\.shopify\.com\/videos\/c\/o\/v\/a5a1f39d0b5f48269f9d7b523b62be14\.mp4"[^>]*><\/video><\/div><div class="bsp-ad-bottom"><strong>Value bundle CTA<\/strong>[\s\S]*?<b>VARIANT H<\/b>/
  );
});

test('standalone page remains structurally and syntactically valid', () => {
  for (const tag of ['div', 'section', 'main', 'header', 'footer', 'style', 'script']) {
    const opens = (html.match(new RegExp(`<${tag}\\b`, 'gi')) ?? []).length;
    const closes = (html.match(new RegExp(`<\\/${tag}>`, 'gi')) ?? []).length;
    assert.equal(opens, closes, `unbalanced <${tag}> tags (${opens} vs ${closes})`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), [], 'duplicate IDs found');
  const idSet = new Set(ids);
  const hashAnchors = [...html.matchAll(/<a\b[^>]*\bhref="#([^"]+)"/g)].map((match) => match[1]);
  const missingHashTargets = hashAnchors.filter((target) => !idSet.has(target));
  assert.deepEqual(missingHashTargets, [], `unresolved local #hash anchor targets: ${missingHashTargets.join(', ')}`);
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  scripts.forEach(([, source], index) => {
    assert.doesNotThrow(() => new Function(source), `syntax error in inline script #${index + 1}`);
  });
  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  assert.ok(styles.length >= 1, 'expected at least one <style> block');
  styles.forEach((css, index) => {
    const opens = (css.match(/\{/g) ?? []).length;
    const closes = (css.match(/\}/g) ?? []).length;
    assert.equal(opens, closes, `unbalanced CSS braces in <style> block #${index + 1} (${opens} vs ${closes})`);
  });
});

test('page is paste-ready for an Elementor Custom HTML widget', () => {
  assert.doesNotMatch(html, /<!doctype|<html\b|<head\b|<body\b|<meta\b|<title\b/i);
  assert.match(html, /^<!-- Elementor Custom HTML: paste this entire file into one HTML widget -->/);
  assert.match(html, /<style>[\s\S]*@import url\('https:\/\/fonts\.googleapis\.com/);
  assert.match(html, /<div class="bsp-page" id="bsp-top" data-elementor-custom-html>/);
  assert.match(html, /<script>[\s\S]*const root=document\.querySelector\('\.bsp-page\[data-elementor-custom-html\]'\)/);
});

test('scaling section stacks vertical above horizontal on left with 3-ad animated line graph on right', () => {
  assert.match(html, /class="bsp-scale-stack"><article class="bsp-scale-card bsp-reveal">[\s\S]*?Vertical scaling[\s\S]*?<\/article><article class="bsp-scale-card bsp-reveal">[\s\S]*?Horizontal scaling[\s\S]*?<\/article><\/div><article class="bsp-scale-graph-card bsp-reveal" id="bsp-scale-graph"/);
  assert.match(html, /#bsp-scaling \.bsp-scale-cards\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*\.92fr\)\s*minmax\(0,\s*1\.08fr\)/);
  assert.match(html, /#bsp-scaling \.bsp-scale-stack\s*\{[^}]*grid-column:\s*1;\s*display:\s*flex;\s*flex-direction:\s*column/);
  assert.match(html, /#bsp-scaling \.bsp-scale-graph-card\s*\{[^}]*grid-column:\s*2/);
  assert.match(html, /@media \(max-width:1020px\)[\s\S]*?#bsp-scaling \.bsp-scale-cards\s*\{\s*grid-template-columns:\s*minmax\(0,\s*\.88fr\)\s*minmax\(0,\s*1\.12fr\)/);
  assert.match(html, /@media \(max-width:800px\)[\s\S]*?#bsp-scaling \.bsp-scale-cards\s*\{\s*grid-template-columns:\s*1fr\s*\}/);
  assert.match(html, /id="bsp-ad1-line"[^>]*stroke="#dc2626"/);
  assert.match(html, /id="bsp-ad2-line"[^>]*stroke="#ef4444"/);
  assert.match(html, /id="bsp-ad3-line"[^>]*stroke="#16a34a"/);
  assert.match(html, /const GX0=54,GX1=566,GYB=266,GH=238,GSTEPS=32;/);
  assert.match(html, /<circle cx="54" cy="266"/);
  assert.match(html, /id="bsp-scale-progress-fill"/);
  assert.match(html, /id="bsp-scale-replay"/);
  assert.match(html, /const getScalingTargets=\(\)=>\{/);
  assert.match(html, /const renderScaleGraph=\(peak,sweep,barPct\)=>\{/);
});

test('scaling graph curves start from bottom-left (54, 266) and Ad 03 rises with budget and horizontal expansion', () => {
  const scriptSource = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)][0][1];
  const createEl = (id, initProps = {}) => {
    const attrs = {};
    const listeners = {};
    const styleProps = {};
    const classSet = new Set();
    return {
      id,
      value: initProps.value ?? '',
      textContent: '',
      innerHTML: '',
      dataset: initProps.dataset ?? {},
      attrs,
      style: {
        setProperty(k, v) { styleProps[k] = String(v); },
        getPropertyValue(k) { return styleProps[k] ?? ''; },
        set width(v) { styleProps.width = String(v); },
        get width() { return styleProps.width ?? ''; },
        set transform(v) { styleProps.transform = String(v); },
        get transform() { return styleProps.transform ?? ''; },
        set transitionDelay(v) { styleProps.transitionDelay = String(v); }
      },
      classList: {
        add(...c) { c.forEach((x) => classSet.add(x)); },
        remove(...c) { c.forEach((x) => classSet.delete(x)); },
        toggle(c, force) {
          if (force === undefined) return classSet.has(c) ? (classSet.delete(c), false) : (classSet.add(c), true);
          if (force) classSet.add(c); else classSet.delete(c);
          return !!force;
        },
        contains(c) { return classSet.has(c); }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] ?? null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
      dispatch(type) { (listeners[type] ?? []).forEach((fn) => fn({ target: this, preventDefault() {} })); },
      matches() { return false; },
      querySelector() { return null; },
      appendChild() {},
      getBoundingClientRect() { return { top: 0, bottom: 100, left: 0, width: 100, height: 100 }; },
      offsetTop: 0,
      offsetHeight: 100
    };
  };

  const els = new Map([
    ['#bsp-budget-slider', createEl('bsp-budget-slider', { value: '5000' })],
    ['#bsp-budget-label', createEl('bsp-budget-label')],
    ['#bsp-budget-note', createEl('bsp-budget-note')],
    ['#bsp-ad1-line', createEl('bsp-ad1-line')],
    ['#bsp-ad2-line', createEl('bsp-ad2-line')],
    ['#bsp-ad3-line', createEl('bsp-ad3-line')],
    ['#bsp-ad3-area', createEl('bsp-ad3-area')],
    ['#bsp-ad1-dot', createEl('bsp-ad1-dot')],
    ['#bsp-ad2-dot', createEl('bsp-ad2-dot')],
    ['#bsp-ad3-dot', createEl('bsp-ad3-dot')],
    ['#bsp-ad3-halo', createEl('bsp-ad3-halo')],
    ['#bsp-scale-clip-rect', createEl('bsp-scale-clip-rect')],
    ['#bsp-sweep-guide', createEl('bsp-sweep-guide')],
    ['#bsp-ad3-tag-pill', createEl('bsp-ad3-tag-pill')],
    ['#bsp-ad3-tag-text', createEl('bsp-ad3-tag-text')],
    ['#bsp-scale-progress-fill', createEl('bsp-scale-progress-fill')],
    ['#bsp-scale-progress-track', createEl('bsp-scale-progress-track')],
    ['#bsp-scale-progress-pct', createEl('bsp-scale-progress-pct')],
    ['#bsp-scale-stage-badge', createEl('bsp-scale-stage-badge')],
    ['#bsp-ad3-index', createEl('bsp-ad3-index')],
    ['#bsp-scale-context', createEl('bsp-scale-context')],
    ['#bsp-horizontal-note', createEl('bsp-horizontal-note')],
    ['#bsp-scale-replay', createEl('bsp-scale-replay')],
    ['#bsp-scale-graph', createEl('bsp-scale-graph')],
    ['#bsp-wave', createEl('bsp-wave')]
  ]);
  const expandBtns = [0, 1, 2].map((i) => createEl(`expand-${i}`, { dataset: { expand: String(i) } }));
  const stepEls = [0, 35, 65, 90].map((m) => createEl(`step-${m}`, { dataset: { stepMin: String(m) } }));

  const root = {
    querySelector(sel) { return els.get(sel) ?? null; },
    querySelectorAll(sel) {
      if (sel === '[data-expand]') return expandBtns;
      if (sel === '#bsp-scale-steps [data-step-min]') return stepEls;
      return [];
    }
  };
  const ctx = {
    Math,
    Number,
    String,
    Array,
    Date,
    RegExp,
    scrollY: 0,
    innerHeight: 900,
    requestAnimationFrame() { return 1; },
    cancelAnimationFrame() {},
    performance: { now: () => 0 },
    navigator: {},
    window: {
      matchMedia: () => ({ matches: true }),
      addEventListener() {}
    },
    document: {
      documentElement: { scrollHeight: 2000 },
      createElement(tag) { return createEl(tag); },
      querySelector(sel) { return sel === '.bsp-page[data-elementor-custom-html]' ? root : els.get(sel) ?? null; },
      getElementById(id) { return els.get(`#${id}`) ?? null; },
      addEventListener() {}
    }
  };
  vm.runInNewContext(scriptSource, ctx);

  for (const id of ['#bsp-ad1-line', '#bsp-ad2-line', '#bsp-ad3-line']) {
    const pathD = els.get(id).getAttribute('d');
    assert.ok(pathD && pathD.startsWith('M 54.0 266.0'), `${id} must start at bottom-left (54, 266), got: ${pathD?.slice(0, 30)}`);
  }

  const slider = els.get('#bsp-budget-slider');
  const ad3Dot = els.get('#bsp-ad3-dot');
  const ad2Dot = els.get('#bsp-ad2-dot');
  const pctEl = els.get('#bsp-scale-progress-pct');
  const fillEl = els.get('#bsp-scale-progress-fill');

  const yAt5k = Number(ad3Dot.getAttribute('cy'));
  const yAd2End = Number(ad2Dot.getAttribute('cy'));
  const pctAt5k = parseInt(pctEl.textContent, 10);
  assert.ok(yAt5k < yAd2End, `Ad 03 green endpoint (${yAt5k}) should beat Ad 02 red (${yAd2End}) even at ₹5,000`);

  slider.value = '18000';
  slider.dispatch('input');
  const yAt18k = Number(ad3Dot.getAttribute('cy'));
  const pctAt18k = parseInt(pctEl.textContent, 10);
  assert.ok(yAt18k < yAt5k, `Increasing budget to ₹18,000 must raise green Ad 03 higher (lower SVG y: ${yAt18k} vs ${yAt5k})`);
  assert.ok(pctAt18k > pctAt5k, `Progressing bar % should increase with budget (${pctAt18k}% vs ${pctAt5k}%)`);
  assert.equal(fillEl.style.width, `${pctAt18k}.0%`);
  assert.equal(els.get('#bsp-budget-label').textContent, '₹18,000');

  expandBtns[2].dispatch('click');
  const yAfterExpand = Number(ad3Dot.getAttribute('cy'));
  const pctAfterExpand = parseInt(pctEl.textContent, 10);
  assert.ok(yAfterExpand < yAt18k, `Horizontal expansion should lift green Ad 03 further (${yAfterExpand} vs ${yAt18k})`);
  assert.ok(pctAfterExpand > pctAt18k, `Progressing bar % should reflect horizontal scaling (${pctAfterExpand}% vs ${pctAt18k}%)`);

  // Verify synchronized sweep animation & progressing bar under active motion
  let nextRaf = null;
  let nowMs = 0;
  ctx.performance.now = () => nowMs;
  ctx.requestAnimationFrame = (fn) => { nextRaf = fn; return 2; };
  ctx.window.matchMedia = () => ({ matches: false });
  els.get('#bsp-scale-replay').dispatch('click');
  assert.equal(els.get('#bsp-scale-progress-track').classList.contains('is-animating'), true);
  nowMs = 450;
  nextRaf?.(nowMs);
  const midClipW = Number(els.get('#bsp-scale-clip-rect').getAttribute('width'));
  const midBarW = parseFloat(fillEl.style.width);
  assert.ok(midClipW > 10 && midClipW < 516, `expected mid-sweep clip width inside plot, got ${midClipW}`);
  assert.ok(midBarW > 0 && midBarW < pctAfterExpand, `expected mid-animation progress bar inside (0, ${pctAfterExpand}), got ${midBarW}`);
  nowMs = 1300;
  nextRaf?.(nowMs);
  assert.equal(els.get('#bsp-scale-progress-track').classList.contains('is-animating'), false);
  assert.equal(parseInt(pctEl.textContent, 10), pctAfterExpand);
});

test('creative lab uses 8 video reel cards spreading on scroll with a mobile slider', () => {
  assert.doesNotMatch(html, /bsp-ad-illustration|bsp-lab-grid|bsp-ad-top|bsp-ad-headline|bsp-card-headline/);
  assert.match(
    html,
    /<section class="bsp-section bsp-lab" id="bsp-creative">[\s\S]*?<div class="bsp-lab-column">[\s\S]*?<div class="bsp-lab-header bsp-reveal">[\s\S]*?<h2 class="bsp-section-title">[\s\S]*?<p class="bsp-lead">[\s\S]*?<div class="bsp-lab-showcase">[\s\S]*?<div class="bsp-lab-stage bsp-reveal" id="bsp-lab-stage"[\s\S]*?<div class="bsp-lab-slider-controls"[\s\S]*?<div class="bsp-lab-copy">[\s\S]*?id="bsp-test-panel"[\s\S]*?class="bsp-test-foot bsp-reveal"/
  );
  const photoCount = (html.match(/<img class="bsp-ad-photo"/g) ?? []).length;
  const videoCount = (html.match(/class="bsp-ad-video"/g) ?? []).length;
  assert.equal(photoCount, 0, `expected no photo cards, got ${photoCount}`);
  assert.equal(videoCount, 8, `expected 8 video creative cards, got ${videoCount}`);
  assert.equal((html.match(/data-lab-dot="/g) ?? []).length, videoCount);
  assert.doesNotMatch(html, /id="bsp-card-photo"|const cardPhoto=q\('#bsp-card-photo'\)/);
  assert.doesNotMatch(html, /bsp-test-nav|bsp-test-tab|data-test=|01 · Hook|02 · Visual|03 · CTA/);
  assert.match(html, /const updateLabSpread=\(\)=>\{[\s\S]*?setProperty\('--lab-spread'/);
  assert.match(html, /id="bsp-lab-prev"[\s\S]*?id="bsp-lab-dots"[\s\S]*?id="bsp-lab-slide-count"[\s\S]*?id="bsp-lab-next"/);
  assert.match(html, /@media \(max-width:800px\)[\s\S]*?\.bsp-lab-stage\{[^}]*overflow-x:auto;scroll-snap-type:x mandatory/);

  const scriptSource = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)][0][1];
  const createNode = (classes = []) => {
    const classSet = new Set(classes);
    const listeners = {};
    const styleProps = {};
    return {
      dataset: {},
      classList: {
        add(...c) { c.forEach((x) => classSet.add(x)); },
        remove(...c) { c.forEach((x) => classSet.delete(x)); },
        toggle(c, f) { if (f === undefined) return classSet.has(c) ? (classSet.delete(c), false) : (classSet.add(c), true); if (f) classSet.add(c); else classSet.delete(c); return !!f; },
        contains(c) { return classSet.has(c); }
      },
      style: { setProperty(k, v) { styleProps[k] = String(v); }, getPropertyValue(k) { return styleProps[k] ?? ''; }, set transform(v) {}, set transitionDelay(v) {} },
      setAttribute() {},
      removeAttribute() {},
      appendChild() {},
      getBoundingClientRect() { return { top: 0, left: 0, width: 200, height: 356 }; },
      addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
      dispatch(type, evt = {}) { (listeners[type] ?? []).forEach((fn) => fn(evt)); }
    };
  };
  const cards = [0, 1].map(() => {
    const card = createNode(['bsp-creative-card']);
    const video = { ...createNode(['bsp-ad-video']), muted: true, paused: true, currentTime: 0, plays: 0, pauses: 0, play() { this.paused = false; this.plays += 1; return Promise.resolve(); }, pause() { this.paused = true; this.pauses += 1; } };
    card.querySelector = (sel) => (sel === '.bsp-ad-video' ? video : null);
    card.video = video;
    return card;
  });
  const stageEl = createNode(['bsp-lab-stage']);
  const waveEl = createNode();
  const root = {
    querySelector(sel) {
      if (sel === '#bsp-lab-stage') return stageEl;
      if (sel === '#bsp-wave') return waveEl;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === '#bsp-lab-stage .bsp-creative-card') return cards;
      return [];
    }
  };
  vm.runInNewContext(scriptSource, {
    Math, Number, String, Array, Date, RegExp, scrollY: 0, innerHeight: 900,
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    performance: { now: () => 0 }, navigator: {},
    window: { matchMedia: () => ({ matches: false }), addEventListener() {} },
    document: { documentElement: { scrollHeight: 2000 }, createElement() { return createNode(); }, querySelector(sel) { return sel === '.bsp-page[data-elementor-custom-html]' ? root : null; }, getElementById() { return null; }, addEventListener() {} }
  });
  cards[0].dispatch('pointerenter', { pointerType: 'mouse' });
  assert.equal(cards[0].video.plays, 1);
  assert.equal(cards[0].classList.contains('is-playing'), true);
  assert.equal(cards[0].video.paused, false);
  cards[1].dispatch('mouseenter');
  assert.equal(cards[0].video.pauses, 1);
  assert.equal(cards[0].classList.contains('is-playing'), false);
  assert.equal(cards[1].video.plays, 1);
  cards[1].dispatch('mouseleave');
  assert.equal(cards[1].video.pauses, 1);
  assert.equal(cards[1].classList.contains('is-playing'), false);
});
