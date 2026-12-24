#!/usr/bin/env node
// Imports the Elementor "Custom HTML" page snippets in /legacy into the Next.js app.
//
//   node scripts/import-legacy.mjs          (or: npm run import:legacy)
//
// For every page in scripts/pages.config.mjs it:
//   1. rewrites links to blueslag.com pages that exist in this app to local routes
//      (https://blueslag.com/creative/ -> /creative/), and relative asset paths to /assets/...
//   2. moves every inline <script> into its own static file in public/legacy/<slug>/ and
//      leaves a <script src> tag at exactly the same spot in the markup. The browser runs
//      it while parsing the server-rendered HTML, just as it ran the inline script, so
//      document.currentScript, partial-DOM timing, DOMContentLoaded and load all behave
//      as in the original page.
//   3. writes the markup (styles included, untouched) to content/pages/<slug>.html.
//
// Re-run it whenever a file in /legacy changes. It overwrites the generated files.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCAL_ROUTES, PAGES } from './pages.config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const legacyDir = join(root, 'legacy');
const contentDir = join(root, 'content', 'pages');
const publicScriptsDir = join(root, 'public', 'legacy');

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function rewriteUrls(src) {
  let out = src;
  // Pages that now live in this app: https://blueslag.com/<route>/... -> /<route>/...
  const routes = LOCAL_ROUTES.map(escapeRe).join('|');
  out = out.replace(new RegExp(`https://blueslag\\.com/(${routes})/`, 'g'), '/$1/');
  // Home: https://blueslag.com/ followed by a hash or the end of the attribute/string.
  out = out.replace(/https:\/\/blueslag\.com\/(?=[#"'`\s<)])/g, '/');
  // Relative asset paths ('assets/x.webp') must not resolve against /development/ etc.
  out = out.replace(/(["'(])assets\//g, '$1/assets/');
  return out;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&amp;|&/g, 'and')
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
}

// The section banner comment closest before `index`, e.g. "07. SECTION 4: PERFORMANCE ...".
function sectionNameBefore(html, index) {
  const head = html.slice(0, index);
  const re = /<!--\s*=+\s*\n\s*([^\n]+)/g;
  let m;
  let last = null;
  while ((m = re.exec(head))) last = m[1];
  if (!last) return 'page';
  return slugify(last.replace(/^[A-Z]?\d+[A-Z]?\.\s*/i, '').replace(/^SECTION\s+\d+[A-Z]?:\s*/i, '')) || 'section';
}

const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);

const summary = [];

for (const page of PAGES) {
  const sourcePath = join(legacyDir, page.source);
  const original = readFileSync(sourcePath, 'utf8');
  const html = rewriteUrls(original);

  const outScripts = join(publicScriptsDir, page.slug);
  rmSync(outScripts, { recursive: true, force: true });
  mkdirSync(outScripts, { recursive: true });

  let count = 0;
  let inlineBytes = 0;
  const markup = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (tag, attrs, body, offset) => {
    if (/\bsrc\s*=/.test(attrs)) return tag; // external (GSAP, Calendly): leave exactly as authored
    if (/\btype\s*=\s*["']?(?!text\/javascript|module)[^"'\s>]+/i.test(attrs)) return tag; // data blocks
    if (!body.trim()) return tag;
    count += 1;
    inlineBytes += body.length;
    const name = `${String(count).padStart(2, '0')}-${sectionNameBefore(html, offset)}`;
    const file = `${name}.${hash(body)}.js`;
    writeFileSync(join(outScripts, file), `${body.replace(/^\n+/, '').replace(/\s+$/, '')}\n`);
    return `<script${attrs} src="/legacy/${page.slug}/${file}"></script>`;
  });

  mkdirSync(contentDir, { recursive: true });
  writeFileSync(join(contentDir, `${page.slug}.html`), markup);
  summary.push({
    route: `${page.route === '/' ? '/' : `${page.route}/`}`,
    source: page.source,
    scripts: count,
    'markup KB': Math.round(markup.length / 1024),
    'scripts KB': Math.round(inlineBytes / 1024),
  });
}

console.table(summary);
