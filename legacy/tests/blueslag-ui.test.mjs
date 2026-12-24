import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Pages are scoped for Elementor: every selector starts with :is(#<page>,#<portal>).
// Assertions read the CSS as authored, so the prefix is removed and the scoped root rule
// (which used to be :root / html / body) reads as :root.
const descope = (src) => src
  .replace(/:is\(#[\w-]+,#[\w-]+-portal\)(?=\s*\{)/g, ':root')
  .replace(/:is\(#[\w-]+,#[\w-]+-portal\)\s?/g, '');
const html = descope(readFileSync(new URL('../blueslag-wingify-inspired.html', import.meta.url), 'utf8'));
const expHtml = descope(readFileSync(new URL('../Experiment.html', import.meta.url), 'utf8'));

test('old layouts, superseded overrides, and temporarily hidden sections are removed and blocks are modular', () => {
  for (const legacySelector of [
    'announcement',
    'visual-collage',
    'marquee-section',
    'bs-industries',
    'growth-loop',
    '#approach',
    'problem-art',
    'loop-graphic',
    'original.replaceWith',
    'growthSection.remove',
    'hero.before(contact)'
  ]) {
    assert.equal(html.includes(legacySelector), false, `unexpected legacy token: ${legacySelector}`);
  }
  assert.match(html, /TABLE OF CONTENTS/);
  const styleBlocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  const scriptBlocks = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(styleBlocks.length >= 10, `expected modular <style> blocks, got ${styleBlocks.length}`);
  assert.ok(scriptBlocks.length >= 10, `expected modular <script> blocks, got ${scriptBlocks.length}`);
});

test('HTML is ready to paste into an Elementor Custom HTML widget and all scripts are valid', () => {
  assert.doesNotMatch(html, /<!doctype html>|<\/?(?:html|head|body)\b/i);
  assert.match(html, /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@3\.12\.5\/dist\/gsap\.min\.js"><\/script>/);
  assert.match(html, /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@3\.12\.5\/dist\/ScrollTrigger\.min\.js"><\/script>/);
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length >= 10, `expected modular <script> blocks, got ${scripts.length}`);
  scripts.forEach(([, source], index) => {
    assert.doesNotThrow(() => new Function(source), `syntax error in <script> block #${index + 1}`);
  });
});

test('navigation uses a sticky glass pill and hides outer bar over top-contact', () => {
  assert.match(html, /<header class="nav nav-over-contact">/);
  assert.match(html, /\.nav\s*\{[^}]*height:\s*110px;\s*padding:\s*18px 24px;\s*margin-bottom:\s*-110px/);
  assert.match(html, /\.nav\.nav-over-contact\s*\{[^}]*background:\s*transparent\s*!important;\s*border-color:\s*transparent\s*!important;\s*backdrop-filter:\s*none\s*!important;\s*-webkit-backdrop-filter:\s*none\s*!important;\s*box-shadow:\s*none\s*!important/);
  assert.match(html, /\.nav-inner\.wrap\s*\{[^}]*background:\s*rgba\(255,\s*255,\s*255,\s*0?\.76\);[^}]*backdrop-filter:\s*blur\(22px\)/);
  assert.match(html, /<a href="#service-showcase">All services<\/a>/);
  assert.match(html, /class="dropdown mega-dropdown"/);
  assert.match(html, /class="mega-cols"/);
  assert.match(html, /class="mega-feature"/);
  assert.match(html, /class="mega-foot"/);
  assert.match(html, /const scheduleClose = \(\) => \{/);
  assert.match(html, /\.navdrop:before\s*\{[^}]*top:\s*54px;\s*height:\s*44px/);
  assert.doesNotMatch(html, /href="#work"/);
  assert.match(html, /class="nav-company-link" href="https:\/\/blueslag\.com\/company\/">Company<\/a>/);
  assert.match(html, /\.nav \.navdrop > button:hover[\s\S]*?color:\s*var\(--blue\)/);
  assert.match(html, /\.nav \.dropdown a:hover[\s\S]*?background:\s*#e8f3f9;\s*color:\s*var\(--blue\)/);
  assert.doesNotMatch(html, /#fffedc/i);
  assert.match(html, /class="mobile-nav-actions"/);
  assert.match(html, /siteNav\.classList\.toggle\('nav-over-contact', entry\.isIntersecting\)/);
});

test('top contact hero renders directly first in main with blue theme, icons, and safe GSAP timelines', () => {
  assert.match(html, /<main>(?:(?!<section\b)[\s\S])*?<section class="top-contact" id="contact" aria-labelledby="top-contact-title">/);
  assert.match(html, /\.top-contact\s*\{[^}]*background:\s*linear-gradient\(180deg,\s*#004775 0%,\s*#07527e 72%,\s*#F7F3EB 100%\)/);
  assert.match(html, /\.top-contact:after\s*\{[^}]*background:\s*linear-gradient\(180deg,\s*rgba\(247,\s*243,\s*235,\s*0\),\s*#F7F3EB\)/);
  assert.match(html, /<h2 id="top-contact-title">Turn your Shopify store into a <span class="contact-heading-highlight">Growth Engine\.<\/span><\/h2>/);
  assert.match(html, /#top-contact-title\s*>\s*\.contact-heading-highlight,\s*#top-contact-title\s*>\s*\.contact-heading-highlight:hover\s*\{[^}]*transform:\s*none\s*!important/);
  assert.match(html, /<form class="contact-form" action="https:\/\/blueslag\.com\/contact-us\/" method="get">/);
  assert.match(html, /name="name"[^>]*required/);
  assert.match(html, /name="email"[^>]*type="email"[^>]*required/);
  assert.match(html, /name="phone"[^>]*type="tel"/);
  assert.match(html, /name="website"[^>]*type="url"/);
  assert.match(html, /const bindContactForm = \(form\) => \{/);
  assert.match(html, /const normalizeWebsite = \(raw\) => \{/);
  assert.match(html, /class="contact-honeypot" type="text" name="_gotcha"/);
  assert.match(html, /successBox\.className = 'contact-success'/);
  assert.match(html, /https:\/\/formsubmit\.co\/ajax\/blueslagtech@gmail\.com/);
  assert.match(html, /email:\s*'blueslagtech@gmail\.com'/);
  assert.doesNotMatch(html, /blueslagteam@gmail\.com/);
  assert.match(html, /\.contact-field input\[name="name"\]\s*\{[^}]*background-image:\s*url\("data:image\/svg\+xml/);
  assert.match(html, /\.contact-field input\[name="email"\]\s*\{[^}]*background-image:\s*url\("data:image\/svg\+xml/);
  assert.match(html, /\.contact-field select\s*\{[^}]*appearance:\s*none[^}]*background-image:\s*url\("data:image\/svg\+xml/);
  const particlePositions = html.match(/const particlePositions = \[([\s\S]*?)\];/)?.[1] ?? '';
  assert.equal([...particlePositions.matchAll(/\[\d+,\s*\d+,\s*\d+\]/g)].length, 30);
  assert.match(html, /const intro = gsap\.timeline\(\{ paused: true, defaults: \{ ease: 'power3\.out' \} \}\)/);
  assert.match(html, /const formIntro = gsap\.timeline\(\{ paused: true, defaults: \{ ease: 'power3\.out' \} \}\)/);
  assert.match(html, /const isVisible = bounds\.top < window\.innerHeight \* 0?\.92 && bounds\.bottom > 0/);
  assert.match(html, /if \(isVisible\) \{\s*timeline\.play\(0\)/);
});

test('ecosystem hero includes eight orbit nodes, ten numbered service cards, and fallback marks', () => {
  assert.match(html, /<section class="hero" id="home">/);
  assert.match(html, /\.hero-orbit-field\s*\{[^}]*position:\s*absolute;\s*inset:\s*0;\s*z-index:\s*5;\s*pointer-events:\s*none/);
  assert.match(html, /\.hero-content\s*\{[^}]*isolation:\s*isolate;\s*z-index:\s*6/);
  assert.match(html, /\.hero h1\s*\{[^}]*max-width:\s*1000px;\s*margin:\s*19px auto 22px;\s*font-size:\s*clamp\(3rem,\s*4\.8vw,\s*5\.2rem\)/);
  assert.match(html, /\.hero-service-card\s*\{[^}]*box-shadow:\s*none/);
  assert.match(html, /\.hero-service-card:hover,\s*\.hero-service-card\.is-process-active\s*\{[^}]*box-shadow:\s*none/);

  const orbitBlock = html.match(/const orbitItems = \[([\s\S]*?)\];/)?.[1] ?? '';
  const positions = [...orbitBlock.matchAll(/x:\s*(-?\d+),\s*y:\s*(-?\d+),\s*dx:\s*(-?\d+),\s*dy:\s*(-?\d+)/g)].map((m) => ({
    x: Number(m[1]), y: Number(m[2]), dx: Number(m[3]), dy: Number(m[4])
  }));
  assert.equal(positions.length, 8);
  positions.forEach(({ x, y, dx, dy }) => {
    assert.ok(x >= 0 && x <= 100);
    assert.ok(y >= 0 && y <= 100);
    assert.notEqual(dx + dy, 0);
  });

  const servicesBlock = html.match(/const services = \[([\s\S]*?)\];/)?.[1] ?? '';
  for (const name of [
    'Shopify Development', 'UI/UX Design', 'Creative Ads', 'Meta Ads',
    'Performance Marketing', 'SEO', 'CRO Optimization', 'AI Content & UGC',
    'Store Maintenance', 'Analytics & Growth'
  ]) {
    assert.match(servicesBlock, new RegExp(`name: '${name.replace('/', '\\/')}'`));
  }
  assert.doesNotMatch(orbitBlock + servicesBlock, /#7457e8|#8d66e8|#6a55e8/i);
  assert.match(html, /holder\.dataset\.fallback = item\.mark/);
  assert.match(html, /image\.addEventListener\('error'/);
});

test('hero heading scatter animation reverses on viewport exit and entry', () => {
  assert.match(html, /\.hero-heading-word\s*\{[^}]*display:\s*inline-block;\s*white-space:\s*nowrap/);
  assert.match(html, /\.hero-scatter-ready \.hero-heading-char\s*\{[^}]*opacity:\s*0;\s*filter:\s*blur\(7px\);\s*transform:\s*translate3d\(var\(--scatter-x\),\s*var\(--scatter-y\),\s*0\)/);
  assert.match(html, /\.hero-scatter-ready\.hero-scatter-active \.hero-heading-char\s*\{[^}]*opacity:\s*1;\s*filter:\s*blur\(0\);\s*transform:\s*translate3d\(0,\s*0,\s*0\)/);
  assert.match(html, /heroHeading\.dataset\.scatterReady = 'true'/);
  assert.match(html, /heroHeading\.setAttribute\('aria-label', accessibleText\)/);
  assert.match(html, /threshold:\s*0?\.25,\s*rootMargin:\s*'0px 0px -12% 0px'/);
});

test('3D phone slider, services showcase, creative marquee, and performance marketing sections are in exact order', () => {
  const order = [
    '<section class="top-contact" id="contact"',
    '<section class="hero" id="home">',
    '<section class="bs-reveal-showcase"',
    '<section class="wf-story" id="wireframe-story"',
    '<section class="section service-showcase" id="service-showcase"',
    '<section class="pcm-section" id="problem"',
    '<section class="pm-hero"',
    '<section class="section dark" id="services">',
    '<section class="section solutions" id="solutions">',
    '<section class="section results bs-testimonials" id="results"',
    '<section class="cta" id="contact-cta">'
  ];
  let prev = -1;
  for (const marker of order) {
    const pos = html.indexOf(marker);
    assert.ok(pos > prev, `expected ${marker} after index ${prev}, got ${pos}`);
    prev = pos;
  }
});

test('services showcase supports accessible interactive previews and blue glass orbs', () => {
  assert.match(html, /<div class="service-showcase-glass" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/div>/);
  assert.match(html, /\.service-showcase-glass i\s*\{[^}]*opacity:\s*0?\.52[^}]*animation:\s*showcase-glass-drift/);
  assert.match(html, /\.showcase-service-button:focus-visible:before\s*\{[^}]*background:\s*linear-gradient\(100deg,\s*var\(--showcase-blue\),\s*var\(--showcase-blue-deep\)\)/);
  assert.match(html, /\.showcase-service-button:hover:before\s*\{[^}]*background:\s*linear-gradient\(100deg,\s*var\(--showcase-blue\),\s*var\(--showcase-blue-deep\)\)/);
  assert.match(html, /#service-showcase \.showcase-service-button:hover[\s\S]*?background:\s*transparent/);
  assert.match(html, /\.bs-reveal-showcase \.bs-reveal-dot:hover[\s\S]*?background:\s*#025b95/);
  assert.match(html, /#services \.flip-toggle:hover[\s\S]*?color:\s*var\(--blue\)/);
  for (const title of ['Shopify Development', 'Performance Marketing', 'Meta Ads', 'SEO &amp; CRO', 'AI Content &amp; UGC', 'Store Maintenance']) {
    assert.match(html, new RegExp(`data-title="${title}"`));
  }
  assert.match(html, /button\.addEventListener\('pointerenter'/);
  assert.match(html, /button\.addEventListener\('focus'/);
  assert.match(html, /button\.addEventListener\('click'/);
  assert.match(html, /void root\.offsetWidth;/);
  assert.match(html, /previewDev\._bsDevPlay\(replay \|\| tabChanged\)/);
  assert.match(html, /previewMeta\._bsMetaPlay\(replay \|\| tabChanged\)/);
  assert.match(html, /previewUgc\._bsUgcPlay\(replay \|\| tabChanged\)/);
  assert.match(html, /previewSeo\._bsSeoPlay\(replay \|\| tabChanged\)/);
  assert.match(html, /previewSocial\._bsSocialPlay\(replay \|\| tabChanged\)/);
  assert.match(html, /data-title="Shopify Development"[^>]*data-preview-type="dev"/);
  assert.match(html, /<div class="bs-dev" data-preview-dev role="group" aria-label="Illustration of a custom Shopify storefront being developed"/);
  assert.match(html, /class="bs-dev-note">Illustrative storefront concept</);
  assert.match(html, /data-title="Performance Marketing"[^>]*data-preview-type="meta"/);
  assert.match(html, /<div class="bs-meta" data-preview-meta[^>]*aria-label="Illustrative Meta Ads campaign performance"/);
  assert.match(html, /class="bs-meta-caption">CAMPAIGN PERFORMANCE · DEMO</);
  assert.match(html, /data-ma-count="revenue">₹2L</);
  assert.match(html, /data-ma-count="roas">4\.0×</);
  assert.match(html, /data-title="AI Content &amp; UGC"[^>]*data-preview-type="ugc"/);
  assert.match(html, /<div class="bs-ugc" data-preview-ugc[^>]*aria-label="AI content and UGC production illustration, demonstration workflow"/);
  assert.match(html, /class="bs-ugc-caption">CONTENT PRODUCTION · DEMO WORKFLOW</);
  assert.match(html, /class="bs-ugc-play" type="button"/);
  assert.match(html, /data-title="SEO &amp; CRO"[^>]*data-preview-type="seo"/);
  assert.match(html, /<div class="bs-seo" data-preview-seo[^>]*aria-label="SEO and conversion rate optimization illustration, demonstration metrics"/);
  assert.match(html, /class="bs-seo-caption">SEARCH → CONVERSION · DEMO DATA</);
  assert.match(html, /data-title="Social media Management"[^>]*data-preview-type="social"/);
  assert.match(html, /<div class="bs-social" data-preview-social[^>]*aria-label="Social media management, illustrative content calendar and demonstration metrics"/);
  assert.match(html, /class="bs-social-caption">PLAN · PUBLISH · ENGAGE · DEMO</);
  assert.match(html, /const showDevPreview = previewType === 'dev';/);
  assert.match(html, /const showMetaPreview = previewType === 'meta';/);
  assert.match(html, /const showUgcPreview = previewType === 'ugc';/);
  assert.match(html, /const showSeoPreview = previewType === 'seo';/);
  assert.match(html, /const showSocialPreview = previewType === 'social';/);
  assert.match(html, /previewImage\.hidden = showWidgetPreview;/);
  assert.match(html, /previewDev\.hidden = !showDevPreview;/);
  assert.match(html, /previewMeta\.hidden = !showMetaPreview;/);
  assert.match(html, /previewUgc\.hidden = !showUgcPreview;/);
  assert.match(html, /previewSeo\.hidden = !showSeoPreview;/);
  assert.match(html, /previewSocial\.hidden = !showSocialPreview;/);
  assert.match(html, /previewMedia\.classList\.toggle\('is-dev-preview', showDevPreview\);/);
  assert.match(html, /previewMedia\.classList\.toggle\('is-meta-preview', showMetaPreview\);/);
  assert.match(html, /previewMedia\.classList\.toggle\('is-ugc-preview', showUgcPreview\);/);
  assert.match(html, /previewMedia\.classList\.toggle\('is-seo-preview', showSeoPreview\);/);
  assert.match(html, /previewMedia\.classList\.toggle\('is-social-preview', showSocialPreview\);/);
  assert.match(html, /\.service-showcase-preview\s*\{[^}]*border:\s*0;[^}]*background:\s*transparent;[^}]*box-shadow:\s*none;/);
  assert.match(html, /\.service-showcase-image\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1;[^}]*border-radius:\s*24px;/);
  assert.match(html, /\.service-showcase-image\.is-meta-preview,\s*\.service-showcase-image\.is-ugc-preview,\s*\.service-showcase-image\.is-seo-preview,\s*\.service-showcase-image\.is-social-preview,\s*\.service-showcase-image\.is-dev-preview\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1;/);
  assert.match(html, /\.service-showcase-image\.is-meta-preview:after,\s*\.service-showcase-image\.is-ugc-preview:after,\s*\.service-showcase-image\.is-seo-preview:after,\s*\.service-showcase-image\.is-social-preview:after,\s*\.service-showcase-image\.is-dev-preview:after\s*\{\s*display:\s*none;\s*\}/);
  assert.doesNotMatch(html, /service-showcase-preview-top|service-showcase-preview-content|data-preview-label|data-preview-title|data-preview-description|data-preview-tag/);
  assert.match(html, /if \(!showWidgetPreview && button\.dataset\.image\) \{\s*previewImage\.src = button\.dataset\.image;/);
  assert.doesNotMatch(html, /data-title="(?:Shopify Development|Performance Marketing|AI Content &amp; UGC|SEO &amp; CRO|Social media Management)"[^>]*data-image=/);
  assert.doesNotMatch(html, /â‚¹|Ã—|Â·/);
});

test('curved creative marquee matches the latest arc configuration, 9:16 reel videos, and controls', () => {
  assert.match(html, /<section class="pcm-section" id="problem" aria-labelledby="pcm-title">/);
  assert.match(html, /aria-label="Continuously scrolling creative gallery" tabindex="0"/);
  assert.match(html, /--pcm-card-width:\s*205px;\s*--pcm-card-height:\s*364px;/);
  assert.match(html, /const pcmReels = \[/);
  assert.match(html, /const CENTER_AUTOPLAY_COUNT = 3;/);
  assert.match(html, /document\.createElement\('video'\)/);
  assert.doesNotMatch(html, /pcm-reel-poster|video\.poster/);
  assert.match(html, /!dragging && !hoveredCard && !playingCard/);
  assert.match(html, /const arcRadius = Math\.max\(radius - 4\.35, 1\.65\);/);
  assert.match(html, /scale: 1 \+ (?:0)?\.68 \* curve,/);
  assert.match(html, /rotation: -Math\.sign\(distance\) \* 34 \* Math\.asin\(normalized\) \/ \(Math\.PI \/ 2\),/);
  assert.match(html, /depth: -115 \* curve/);
  assert.match(html, /pcmViewport\.addEventListener\('keydown'/);
});

test('performance marketing hero uses shared heading scale, Blueslag blue accent, and cloned gallery tracks', () => {
  assert.match(html, /\.pm-hero \.pm-heading\s*\{[^}]*font-size:\s*var\(--heading-section\);\s*font-weight:\s*900;\s*letter-spacing:\s*-0?\.052em;\s*line-height:\s*1\.06;\s*text-wrap:\s*balance/);
  assert.match(html, /\.pm-hero\s*\{[^}]*--pm-ink:\s*#212027;\s*--pm-gray:\s*#727079;\s*--pm-accent:\s*#025b95;\s*--pm-accent-dark:\s*#014876/);
  assert.match(html, /Performance Marketing Agency · D2C India/);
  assert.match(html, /const pmColumns = \[/);
  assert.equal((html.match(/duration: \d+, delay: -\d+/g) ?? []).length, 3);
  assert.match(html, /\.pm-gallery\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /const clone = group\.cloneNode\(true\)/);
  assert.match(html, /@keyframes pmMarqueeUp/);
  assert.match(html, /@keyframes pmMarqueeDown/);
  assert.match(html, /data-contact-popup-trigger[^>]*>\s*Build a campaign with us/);
  assert.match(html, /id="contact-modal"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(html, /id="modal-contact-name"/);
});

test('flip cards, selected work, warm beige surfaces, and heading blobs stay intact', () => {
  assert.match(html, /:root\s*\{[^}]*--paper:\s*#F7F3EB;[^}]*--white:\s*#FFFDF9;[^}]*--blue:\s*#025b95;/);
  assert.match(html, /\.footer\s*\{[^}]*background:\s*#F1EBE1;\s*color:\s*var\(--ink\);\s*border-top:\s*1px solid var\(--line\)/);
  assert.equal((html.match(/class="feature reveal motion-card flip-card"/g) ?? []).length, 3);
  assert.match(html, /Built for commerce\.<br>\s*Designed for <span class="sol-growth-wrap">growth\./i);
  assert.match(html, /service--commerce/);
  assert.match(html, /service--optimization/);
  assert.match(html, /service--acquisition/);
  assert.match(html, /service--experience/);
  assert.match(html, /\.service\.motion-card:hover\s*\{\s*translate:\s*none;\s*\}/);
  assert.match(html, /#solutions \.service:hover\s*\{\s*transform:\s*translate3d\(0,\s*-6px,\s*0\)/);
  assert.doesNotMatch(html, /#(?:234cda|3158fa|1c44f5|173ff6|1e46f5|07113b|0b2478|133ea8)/i);
  assert.match(html, /#024977/);
  assert.equal((html.match(/class="work-card"/g) ?? []).length, 0);
  assert.doesNotMatch(html, /Ideas made tangible|id="work"|class="section work-section"/);
  assert.equal((html.match(/class="heading-float-blob"/g) ?? []).length, 4);
  const servicesSection = html.match(/<section class="section dark" id="services">[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.ok(servicesSection.length > 0);
  assert.doesNotMatch(servicesSection, /heading-float-blob/);
  assert.match(html, /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/);
});

test('mobile ergonomics, responsive layout, and scroll performance optimizations are active', () => {
  // Scoped for Elementor: the page root keeps it, and html:has(#bs-page) sets it on <html>
  assert.match(html, /:root\s*\{\s*scroll-behavior:\s*auto;\s*\}/);
  assert.match(html, /html:has\(#bs-page\) \{ scroll-behavior: auto;/);
  assert.match(html, /:root\s*\{[^}]*overflow-x:\s*clip;\s*overflow-anchor:\s*none/);
  assert.match(html, /html:has\(#bs-page\) \{[^}]*overflow-anchor: none; overflow-x: clip;/);
  assert.match(html, /const refreshSafe = \(\) => \{/);
  assert.match(html, /button,\s*a\s*\{[^}]*touch-action:\s*manipulation/);
  assert.match(html, /\.menu-toggle\s*\{[^}]*min-width:\s*44px;\s*min-height:\s*44px/);
  assert.match(html, /\.navlinks\s*>\s*a,\s*\.navdrop\s*>\s*button\s*\{[^}]*min-height:\s*44px[^}]*text-align:\s*left/);
  assert.match(html, /\.contact-field input,\s*\.contact-field select\s*\{[^}]*font-size:\s*16px/);
  assert.match(html, /\.contact-form-shell\s*\{[^}]*max-width:\s*520px;[^}]*margin-inline:\s*auto;\s*justify-self:\s*center/);
  assert.match(html, /\.contact-form-heading,\s*\.contact-form-intro\s*\{\s*text-align:\s*center;\s*\}/);
  assert.match(html, /\.contact-form\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(html, /\.contact-stats\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /\.hero-service-viewport\s*\{[^}]*width:\s*calc\(100% \+ 36px\);\s*margin:\s*26px -18px 22px;\s*transform:\s*none/);
  assert.match(html, /\.service-showcase-preview\s*\{[^}]*order:\s*-1;\s*backdrop-filter:\s*none/);
  assert.match(html, /\.service-showcase-image\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1;\s*border-radius:\s*20px/);
  assert.match(html, /\.bs-reveal-arrow\s*\{[^}]*width:\s*40px;\s*height:\s*40px/);
  assert.match(html, /\.bs-reveal-pause\s*\{[^}]*display:\s*grid/);
  assert.match(html, /class="bs-reveal-pause"[^>]*aria-pressed="false"/);
  assert.match(html, /pauseButton\.addEventListener\('click',\s*\(\) => setUserPaused\(!userPaused\)\)/);
  assert.match(html, /const handleMouseOutResume = \(event,\s*relatedWrap\) => \{/);
  assert.match(html, /if \(pausedByScreen\) setUserPaused\(false,\s*true\)/);
  assert.match(html, /screen\.addEventListener\('scroll'/);
  assert.match(html, /\.bs-reveal-brand-link\s*\{[^}]*background:\s*transparent/);
  assert.match(html, /class="bs-reveal-center"/);
  assert.match(html, /class="bs-reveal-brand-link"/);
  assert.doesNotMatch(html, /bs-reveal-caption/);
  assert.match(html, /brandLink\.href = slide\.url/);
  assert.match(html, /class="bs-reveal-scroll-hint"/);
  assert.match(html, /@keyframes bs-scroll-blob/);
  assert.match(html, /hideScrollHint/);
  assert.match(html, /\.bs-reveal-screen\s*\{[^}]*overscroll-behavior:\s*contain;\s*-webkit-overflow-scrolling:\s*touch/);
  assert.match(html, /\.pm-gallery\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /\.flip-toggle,\s*\.flip-back-button\s*\{[^}]*min-height:\s*44px/);
  assert.match(html, /\.flip-card-inner\s*\{[^}]*transition:\s*transform\s+\.72s\s+cubic-bezier\(\.4,\s*0,\s*\.2,\s*1\)/);
  assert.match(html, /\.features\s*\{[^}]*display:\s*flex;[\s\S]*?scroll-snap-type:\s*x mandatory/);
  assert.match(html, /class="services-slider-controls"/);
  assert.match(html, /openButton\.focus\(\{ preventScroll: true \}\)/);
  assert.match(html, /ScrollTrigger\.config\(\{ ignoreMobileResize: true \}\)/);
  assert.match(html, /const isMobileViewport = window\.matchMedia\('\(max-width: 760px\)'\)\.matches/);
  assert.match(html, /if \(isMobileViewport\) \{\s*gsap\.set\(serviceCards/);
  assert.match(html, /if \(!nextWidth \|\| nextWidth === width\) return/);
  assert.match(html, /if \(window\.innerWidth === lastLayoutWidth\) return/);
  assert.match(html, /\.progress\s*\{[^}]*transform:\s*scaleX\(0\)/);
  assert.match(html, /main > section,\s*\.footer\s*\{\s*contain:\s*layout style;\s*\}/);
  assert.match(html, /\.hero:not\(\.is-motion-visible\) \.hero-orbit-node/);
  assert.doesNotMatch(html, /Great digital experiences|quote-section|quote-card|quote-art/);
  assert.match(html, /video\.preload = 'none'/);
  assert.match(html, /const hydrateCardVideo = \(card\) => \{/);
  assert.match(html, /const mobileSliderQuery = window\.matchMedia\('\(max-width: 760px\)'\)/);
  assert.match(html, /const AUTOPLAY_DELAY = 3400;/);
  assert.match(html, /goToCard\(\(activeIndex \+ 1\) % cards\.length\)/);
});

test('client testimonials slider displays verified reviews, Shopify trust bar, 1.6-slide geometry, and modal', () => {
  assert.match(html, /<section class="section results bs-testimonials" id="results" aria-labelledby="bs-testi-title">/);
  assert.match(html, /Client Success Stories/);
  assert.match(html, /Real Brands\. Real Growth\./);
  assert.match(html, /Real Results\./);
  assert.match(html, /bs-testi-anim-ready/);
  assert.match(html, /225 Client Reviews/);
  assert.match(html, /<span>Partner Agency<\/span>/);
  assert.match(html, /<span>Quality of Work<\/span>/);
  assert.match(html, /<span>Communication<\/span>/);

  for (const client of [
    'Raj Gharana Metals',
    'Tavixa',
    'SILICOMOLDS',
    'Raichura Organic Farm',
    'Global Swanky',
    'Celebrity Watches',
    'Bamboo India',
    'SVGH Health Care',
    'The Porwal Shop',
    'Fommy'
  ]) {
    assert.match(html, new RegExp(`client:\\s*'${client}'`));
  }

  assert.match(html, /const CLONE_COUNT = 2;/);
  assert.match(html, /const AUTOPLAY_DELAY = 5500;/);
  assert.match(html, /const TRANSITION_MS = 650;/);
  assert.match(html, /if \(w <= 760\) return \{ visibleSlides: 1\.1, slideGap: 12 \};/);
  assert.match(html, /if \(w <= 1024\) return \{ visibleSlides: 1\.3, slideGap: 16 \};/);
  assert.match(html, /return \{ visibleSlides: 1\.6, slideGap: 24 \};/);
  assert.match(html, /id="bs-testi-modal"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(html, /https:\/\/www\.shopify\.com\/partners\/directory\/partner\/blueslag-technologies/);
  assert.match(html, /View All 225 Reviews on Shopify/);

  for (const selector of [
    /#results \.bs-testi-arrow:hover/,
    /#results \.bs-testi-dot:hover/,
    /#results \.bs-testi-playpause:hover/,
    /#results \.bs-testi-readmore:hover/,
    /#bs-testi-modal \.bs-testi-modal-close:hover/
  ]) {
    assert.match(html, selector);
  }

  assert.match(html, /#results\.bs-testimonials\s*\{[\s\S]*?linear-gradient\(180deg,\s*var\(--paper\) 0%[\s\S]*?var\(--paper\) 100%\)/);
});

test('digital journey cards render obsidian glass theme, capability pills, wave accents, and smooth 3D flip', () => {
  for (const theme of ['build', 'improve', 'grow']) {
    assert.match(html, new RegExp(`data-journey="${theme}"`));
    assert.match(html, new RegExp(`id="bs-jwave-${theme}"`));
  }
  assert.equal((html.match(/class="journey-dash"/g) ?? []).length, 3);
  assert.equal((html.match(/class="journey-pills"/g) ?? []).length, 3);
  assert.equal((html.match(/class="journey-wave"/g) ?? []).length, 3);
  for (const pill of [
    'Shopify Build',
    'Integrations',
    'Custom Themes',
    'Journey Audits',
    'A/B Testing',
    'Speed &amp; CRO',
    'Strategy',
    'Campaigns',
    'Creative Assets'
  ]) {
    assert.ok(html.includes(pill), `missing journey pill: ${pill}`);
  }
});

test("let's talk CTAs open the contact form modal popup and stick at mobile bottom", () => {
  assert.equal((html.match(/data-contact-popup-trigger aria-haspopup="dialog" aria-controls="contact-modal"/g) ?? []).length, 4);
  assert.match(html, /class="mobile-nav-actions">\s*<button type="button" class="btn" data-contact-popup-trigger aria-haspopup="dialog" aria-controls="contact-modal">Let's talk<\/button>/);
  assert.match(html, /class="nav-actions">[\s\S]*?<button type="button" class="btn" data-contact-popup-trigger aria-haspopup="dialog" aria-controls="contact-modal">\s*Let's talk/);
  assert.match(html, /<div class="mobile-sticky-cta" aria-label="Quick contact action">\s*<button type="button" class="mobile-sticky-btn" data-contact-popup-trigger aria-haspopup="dialog" aria-controls="contact-modal">\s*<span>Let's talk<\/span>/);
  assert.match(html, /nav\.querySelectorAll\('a, \[data-contact-popup-trigger\]'\)/);
  assert.match(html, /const trigger = event\.target instanceof Element \? event\.target\.closest\('\[data-contact-popup-trigger\]'\) : null;/);
  assert.match(html, /\.mobile-sticky-cta\s*\{\s*display:\s*none;\s*\}/);
  assert.match(html, /\.mobile-sticky-cta\s*\{[\s\S]*?position:\s*fixed;[\s\S]*?bottom:\s*0;[\s\S]*?z-index:\s*95;/);
  assert.match(html, /\.mobile-sticky-cta \.mobile-sticky-btn:hover,\s*\.mobile-sticky-cta \.mobile-sticky-btn:focus/);
  assert.match(html, /\.footer\s*\{\s*padding:\s*54px 0 calc\(94px \+ env\(safe-area-inset-bottom, 0px\)\);/);
});

test('wireframe-to-live Shopify editor section renders sticky stage, Shopify image, 13 clip sections, and slider handle', () => {
  assert.match(html, /<section class="wf-story" id="wireframe-story" aria-labelledby="wf-story-title">/);
  assert.match(html, /<h2 id="wf-story-title"><em>Custom<\/em> Shopify design<br>and development<\/h2>/);
  assert.match(html, /main > section#wireframe-story\.wf-story\s*\{[^}]*height:\s*620svh;\s*contain:\s*none;\s*overflow:\s*visible;/);
  assert.match(html, /\.wf-pin\s*\{[^}]*position:\s*sticky;\s*top:\s*0;/);
  assert.match(html, /<image id="wf-screen"[^>]*href="https:\/\/cdn\.shopify\.com\/s\/files\/1\/0562\/5525\/0526\/files\/rayva-shopify-editor\.webp\?v=1796293674"/);
  assert.equal((html.match(/class="wf-wire"/g) ?? []).length, 13);
  assert.equal((html.match(/class="wf-tile"/g) ?? []).length, 13);
  for (let i = 0; i < 13; i++) {
    assert.match(html, new RegExp(`<clipPath id="wf-r${i}">`));
  }
  assert.match(html, /<button type="button" class="wf-handle" role="slider" aria-label="Compare wireframe and live design"/);
  assert.match(html, /#wireframe-story \.wf-handle:hover,\s*#wireframe-story \.wf-handle:focus/);
  assert.match(html, /window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
  assert.doesNotMatch(html, /bt-shopify-showcase|assets\/rayva-shopify-editor\.webp/);
});

test('homepage mega menu, CTAs, and footer link Experimentation & CRO routes to https://blueslag.com/experiment/', () => {
  assert.match(html, /\.dropdown a\.mega-head-link\s*\{/);
  assert.match(html, /\.dropdown a\.mega-head-link:after\s*\{\s*margin-left:\s*auto;\s*\}/);
  assert.match(
    html,
    /<a class="mega-head-link" href="https:\/\/blueslag\.com\/experiment\/">[\s\S]*?Experimentation\s*<\/a>/
  );
  assert.match(
    html,
    /<a href="https:\/\/blueslag\.com\/experiment\/#ab-testing">A\/B Testing<\/a>/
  );
  assert.match(
    html,
    /<a href="https:\/\/blueslag\.com\/experiment\/#cro-audits">CRO Audits<\/a>/
  );
  assert.match(
    html,
    /<a href="https:\/\/blueslag\.com\/experiment\/#checkout-optimization">Checkout Optimization<\/a>/
  );
  assert.match(
    html,
    /<a href="https:\/\/blueslag\.com\/experiment\/#cro-audits">Heatmaps &amp; Insights<\/a>/
  );
  assert.match(html, /<div class="mega-foot-links">[\s\S]*?<a href="https:\/\/blueslag\.com\/experiment\/">Experimentation<\/a>/);
  assert.match(html, /<div class="service-showcase-categories"[^>]*>[\s\S]*?<a href="https:\/\/blueslag\.com\/experiment\/">UX &amp; CONVERSION<\/a>/);
  assert.match(html, /<a class="feature-back-link" href="https:\/\/blueslag\.com\/experiment\/" tabindex="-1">Explore experimentation<\/a>/);
  assert.match(html, /<a class="service service--optimization reveal motion-card" style="--i:1" href="https:\/\/blueslag\.com\/experiment\/">/);
  assert.match(html, /<div class="footer-col">\s*<b>Expertise<\/b>[\s\S]*?<a href="https:\/\/blueslag\.com\/experiment\/">CRO &amp; UX<\/a>/);
});

test('homepage links Home and Performance Marketing routes across header, CTAs, sections, and footer', () => {
  assert.match(html, /<a class="brand" href="https:\/\/blueslag\.com\/" aria-label="Blueslag home">/);
  assert.match(
    html,
    /<a class="mega-head-link" href="https:\/\/blueslag\.com\/performance\/">[\s\S]*?Performance Growth\s*<\/a>/
  );
  for (const subHash of ['#bsp-structure', '#bsp-funnel', '#bsp-scaling', '#bsp-process']) {
    assert.match(html, new RegExp(`<a href="https:\\/\\/blueslag\\.com\\/performance\\/${subHash}">`));
  }
  assert.match(html, /<div class="mega-foot-links">[\s\S]*?<a href="https:\/\/blueslag\.com\/performance\/">Performance Marketing<\/a>/);
  assert.match(html, /<a href="https:\/\/blueslag\.com\/performance\/">Performance<\/a>/);
  assert.match(html, /<div class="service-showcase-categories"[^>]*>[\s\S]*?<a href="https:\/\/blueslag\.com\/performance\/">MARKETING &amp; CREATIVE<\/a>/);
  assert.match(html, /<a class="pm-button pm-button-secondary" href="https:\/\/blueslag\.com\/performance\/">/);
  assert.match(html, /<a class="feature-back-link" href="https:\/\/blueslag\.com\/performance\/" tabindex="-1">Explore performance<\/a>/);
  assert.match(html, /<a class="service service--acquisition reveal motion-card" style="--i:2" href="https:\/\/blueslag\.com\/performance\/">/);
  assert.match(html, /<a class="footer-logo" href="https:\/\/blueslag\.com\/">/);
  assert.match(html, /<div class="footer-col">\s*<b>Expertise<\/b>[\s\S]*?<a href="https:\/\/blueslag\.com\/performance\/">Performance Marketing<\/a>/);
  assert.match(html, /<div class="footer-col">\s*<b>Explore<\/b>\s*<a href="https:\/\/blueslag\.com\/">Home<\/a>/);
});

test('experimentation page is Elementor-ready, syntactically valid, structurally balanced, and wired end-to-end', () => {
  assert.doesNotMatch(expHtml, /<!doctype html>|<\/?(?:html|head|body)\b/i);

  const expScripts = [...expHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(expScripts.length >= 1, 'expected inline script(s) on experimentation page');
  expScripts.forEach(([, source], index) => {
    assert.doesNotThrow(() => new Function(source), `syntax error in experimentation <script> #${index + 1}`);
  });

  // Check balanced container tags, CSS brace balance, typed buttons, unique IDs & local #href targets
  for (const tag of ['style', 'div', 'section']) {
    const opens = (expHtml.match(new RegExp(`<${tag}\\b`, 'gi')) ?? []).length;
    const closes = (expHtml.match(new RegExp(`<\\/${tag}>`, 'gi')) ?? []).length;
    assert.equal(opens, closes, `unbalanced <${tag}> tags on experimentation page (${opens} vs ${closes})`);
  }

  const expStyles = [...expHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  assert.ok(expStyles.length >= 6, `expected modular <style> blocks, got ${expStyles.length}`);
  expStyles.forEach((css, index) => {
    const opens = (css.match(/\{/g) ?? []).length;
    const closes = (css.match(/\}/g) ?? []).length;
    assert.equal(opens, closes, `unbalanced CSS braces in <style> block #${index + 1} (${opens} vs ${closes})`);
  });

  const expButtons = [...expHtml.matchAll(/<button\b([^>]*)>/gi)].map((m) => m[1]);
  assert.ok(expButtons.length >= 8, `expected interactive buttons, got ${expButtons.length}`);
  expButtons.forEach((attrs, index) => {
    assert.match(attrs, /\btype\s*=\s*["'](?:button|submit|reset)["']/i, `button #${index + 1} missing explicit type=`);
  });

  const ids = [...expHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(duplicateIds, [], `duplicate IDs found: ${duplicateIds.join(', ')}`);

  for (const requiredId of [
    'exp-hero',
    'ab-testing',
    'cro-audits',
    'checkout-optimization',
    'process',
    'exp-cta',
    'contact-modal'
  ]) {
    assert.ok(ids.includes(requiredId), `missing required id="${requiredId}"`);
  }

  const idSet = new Set(ids);
  const hashTargets = [...expHtml.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  const missingTargets = hashTargets.filter((target) => !idSet.has(target));
  assert.deepEqual(missingTargets, [], `unresolved local #hash links: ${missingTargets.join(', ')}`);

  // Mega menu and backlinks to main homepage
  assert.match(
    expHtml,
    /<a class="mega-head-link" href="#exp-hero" aria-current="page">[\s\S]*?Experimentation\s*<\/a>/
  );
  assert.match(expHtml, /<a href="#ab-testing">A\/B Testing<\/a>/);
  assert.match(expHtml, /<a href="#cro-audits">CRO Audits<\/a>/);
  assert.match(expHtml, /<a href="#checkout-optimization">Checkout Optimization<\/a>/);
  assert.match(expHtml, /href="https:\/\/blueslag\.com\/"/);
  assert.match(expHtml, /href="https:\/\/blueslag\.com\/performance\/"/);
  assert.doesNotMatch(expHtml, /blueslag\.com\/experimentation|blueslag\.com\/#work/);
  assert.match(expHtml, /href="https:\/\/blueslag\.com\/#contact"/);
  assert.match(expHtml, /document\.activeElement === focusable\[0\]/);

  // Interactive controls, FormSubmit modal, mobile sticky Let's talk, and verified social proof
  assert.match(expHtml, /data-hero-variant="control"/);
  assert.match(expHtml, /data-hero-variant="variant"/);
  assert.match(expHtml, /data-ab-case="pdp"/);
  assert.match(expHtml, /data-ab-case="cart"/);
  assert.match(expHtml, /data-ab-case="collection"/);
  assert.match(expHtml, /class="mobile-sticky-cta"/);
  assert.match(expHtml, /data-contact-popup-trigger/);
  assert.match(expHtml, /https:\/\/formsubmit\.co\/ajax\/blueslagtech@gmail\.com/);
  assert.ok(expHtml.includes('Celebrity Watches'));
  assert.ok(expHtml.includes('225'));
  assert.ok(expHtml.includes('5.0/5'));
});
