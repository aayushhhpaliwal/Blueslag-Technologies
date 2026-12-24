# Blueslag: Next.js site

The Blueslag marketing site on Next.js 16 (App Router). It was migrated from the Elementor
"Custom HTML" page snippets, which are kept in [`legacy/`](legacy/).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Routes

| Route            | Page                                   | Source snippet (legacy/)              |
| ---------------- | -------------------------------------- | ------------------------------------- |
| `/`              | Home                                   | `blueslag-home-crative.html`          |
| `/performance/`  | Performance Marketing                  | `blueslag-performance-marketing.html` |
| `/development/`  | Shopify Development                    | `Shopify.html`                        |
| `/creative/`     | Creative & UGC                         | `Creative.html`                       |
| `/experiment/`   | Experimentation & CRO                  | `Experiment.html`                     |
| `/case-studies/` | Case Studies                           | `blueslag-case-studies.html`          |
| `/company/`      | Company                                | `blueslag-company.html`               |
| `/go-with-flow/` | Go With Flow                           | `blueslag-go-with-flow.html`          |
| `/home-classic/` | Earlier home layout (noindex)          | `blueslag-wingify-inspired.html`      |

Routes, titles and descriptions are set in [`scripts/pages.config.mjs`](scripts/pages.config.mjs).
To change which snippet is the home page, change `source` for the `home` entry and run
`npm run import:legacy`. The cursor trail (`legacy/blueslag-cursor-trail.html`) is already
built into every page.

## How it works

Every page is rendered exactly as authored, so the layout, GSAP and ScrollTrigger animations,
modals, forms, the cursor trail and all the demos behave as they did on Elementor:

- `content/pages/<slug>.html` holds the page markup, with its `<style>` blocks in place.
- `public/legacy/<slug>/NN-<section>.<hash>.js` holds each script that was inline. Its
  `<script src>` tag sits where the inline script was, so the browser runs it at the same point
  while parsing the page. `document.currentScript`, `DOMContentLoaded` and `load` therefore
  behave as before. File names carry a content hash and are served with immutable caching.
- [`lib/legacy-page.tsx`](lib/legacy-page.tsx) renders a page's markup. Every route is
  prerendered as static HTML at build time.
- Links between pages are plain `<a href>` tags, so each page loads fresh with its own
  scripts, as before. Do not swap them for `next/link`: these scripts are written for a full page
  load and do not clean up after themselves.
- Links to blueslag.com pages that exist here now point to the local route
  (`https://blueslag.com/creative/` → `/creative/`). Links to pages that are not part of this
  site (`/contact-us/`, `/team`, `/career/`) and WordPress uploads still point to blueslag.com.
- Images in `public/assets/` are served from `/assets/...`.

## Editing

Edit the generated files directly (`content/pages/*.html`, `public/legacy/**/*.js`).
If you change a script file, also update its `<script src>` reference in the page markup.

If you would rather keep editing the original Elementor snippets, edit the file in `legacy/` and
run `npm run import:legacy`. That **overwrites** `content/pages/` and `public/legacy/` for
every page. The original snippet tests still run against `legacy/`: `npm run test:legacy`.
