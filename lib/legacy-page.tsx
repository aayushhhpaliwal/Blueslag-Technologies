import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { PAGES } from '@/scripts/pages.config.mjs';

export type PageSlug = (typeof PAGES)[number]['slug'];

function getPage(slug: PageSlug) {
  const page = PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown page slug: ${slug}`);
  return page;
}

export function legacyMetadata(slug: PageSlug): Metadata {
  const page = getPage(slug);
  const path = page.route === '/' ? '/' : `${page.route}/`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    robots: 'noindex' in page && page.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: page.title, description: page.description, url: path, siteName: 'Blueslag', type: 'website' },
  };
}

/**
 * Renders one imported Elementor page exactly as authored: its <style> blocks, markup and
 * <script src> tags (see scripts/import-legacy.mjs) go into the server-rendered HTML as is.
 * The browser parses and runs them in document order, the same way it ran the original page,
 * so every animation and interaction keeps its original timing.
 *
 * React never re-renders this subtree (it is static), so the page scripts can change it freely.
 * Links between pages are plain <a href> tags, which load each page fresh.
 */
export function LegacyPage({ slug }: { slug: PageSlug }) {
  const html = readFileSync(join(process.cwd(), 'content', 'pages', `${getPage(slug).slug}.html`), 'utf8');
  return (
    <div
      data-legacy-page={slug}
      style={{ display: 'contents' }}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
