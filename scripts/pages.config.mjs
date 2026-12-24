// Single source of truth for which legacy Elementor snippet becomes which Next.js route.
// `slug` names the generated files (content/pages/<slug>.html, public/legacy/<slug>/*.js).
// `route` is the URL path (without trailing slash; next.config uses trailingSlash: true).
export const PAGES = [
  {
    slug: 'home',
    route: '/',
    source: 'blueslag-home-crative.html',
    title: 'Blueslag | Shopify Development, Performance Marketing & Creative',
    description:
      'Blueslag builds, markets and grows Shopify brands: development, performance marketing, creative & UGC, and CRO experimentation.',
  },
  {
    slug: 'performance',
    route: '/performance',
    source: 'blueslag-performance-marketing.html',
    title: 'Performance Marketing | Blueslag',
    description: 'Meta & Google performance marketing, UGC ad labs and scaling systems for D2C brands.',
  },
  {
    slug: 'development',
    route: '/development',
    source: 'Shopify.html',
    title: 'Shopify Development | Blueslag',
    description: 'Custom Shopify OS 2.0 storefronts, product pages, upsells, checkout and CRO features.',
  },
  {
    slug: 'creative',
    route: '/creative',
    source: 'Creative.html',
    title: 'Creative & UGC | Blueslag',
    description: 'Reel video systems, brand storytelling, AI video & UGC, 3D product renders and landing pages.',
  },
  {
    slug: 'experiment',
    route: '/experiment',
    source: 'Experiment.html',
    title: 'Experimentation & CRO | Blueslag',
    description: 'CRO audits, A/B testing and checkout optimization for Shopify brands.',
  },
  {
    slug: 'case-studies',
    route: '/case-studies',
    source: 'blueslag-case-studies.html',
    title: 'Case Studies | Blueslag',
    description: 'Results from Blueslag growth, marketing and Shopify engagements.',
  },
  {
    slug: 'company',
    route: '/company',
    source: 'blueslag-company.html',
    title: 'Company | Blueslag',
    description: 'Founders, team, milestones and values of Blueslag Technologies, Indore.',
  },
  {
    slug: 'go-with-flow',
    route: '/go-with-flow',
    source: 'blueslag-go-with-flow.html',
    title: 'Go With Flow | Shopify Subscriptions on Any Gateway | Blueslag',
    description: 'Go With Flow: Shopify subscriptions on any payment gateway.',
  },
  {
    // Earlier home page layout (build-first section order). Kept so nothing is lost.
    slug: 'home-classic',
    route: '/home-classic',
    source: 'blueslag-wingify-inspired.html',
    title: 'Blueslag | Home (classic layout)',
    description: 'Blueslag home page, classic section order.',
    noindex: true,
  },
];

// blueslag.com paths that now exist as routes in this app. Links to them become local.
// Anything else on blueslag.com (contact-us, team, career, wp-content uploads) stays absolute.
export const LOCAL_ROUTES = PAGES.map((p) => p.route).filter((r) => r !== '/').map((r) => r.slice(1));
