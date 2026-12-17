// The list of public routes. One source for both the prerenderer and the sitemap, so the two can
// never drift (see seo/sitemap.ts and scripts/prerender.mjs).
import { existsSync, readFileSync } from 'node:fs';
import type { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../lib/prisma.ts';
import { LEGAL_SLUGS } from '../routes/site.ts';
import { CLIENT_TEXT_SLUGS } from '../content/clientText.ts';

export interface PublicRoute {
  /** Path without trailing slash ("/" for home). */
  path: string;
  /** ISO date of the last content change, when the page is backed by a database row. */
  lastmod: string | null;
  /** Prerendered with <meta name="robots" content="noindex"> and left out of the sitemap. */
  noindex: boolean;
}

/** Static pages that are always public (their content lives in code, not the database). */
export const STATIC_PUBLIC_PATHS = [
  '/',
  '/safaris',
  '/northern-circuit',
  '/southern-circuit',
  '/parks',
  '/kilimanjaro',
  '/zanzibar',
  '/tailor-made',
  '/plan-my-safari',
  '/book',
  '/blog',
  '/why-us',
  '/our-guides',
  '/our-safari-vehicles',
  '/peoples-of-tanzania',
  '/explore-tanzania',
  '/reviews',
  '/faq',
  '/travel-info',
  '/contact',
  '/photo-credits',
] as const;

/** Shown only while prices are public; otherwise it redirects to /plan-my-safari and is not a page. */
export const PRICED_PATHS = ['/rate-guide'] as const;

/**
 * Routes rendered only in the browser: never prerendered, never in the sitemap. Prefix match.
 * Admin, search results, the unsubscribe link target and booking confirmations depend on the
 * visitor's session or query string and are noindex.
 */
export const CLIENT_ONLY_PREFIXES = ['/admin', '/search', '/newsletter/unsubscribe', '/book/confirmation'] as const;

export const isClientOnly = (path: string) =>
  CLIENT_ONLY_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

const contentTodo = new URL('../../../CONTENT_TODO.md', import.meta.url);

/**
 * Pages marked noindex in CONTENT_TODO.md (unconfirmed placeholder pages): the backticked paths in
 * list items under the "## Noindex until confirmed" heading, up to the next "## " heading.
 */
export function noindexPaths(markdown?: string): Set<string> {
  const text = markdown ?? (existsSync(contentTodo) ? readFileSync(contentTodo, 'utf8') : '');
  const section = /^## Noindex until confirmed\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text)?.[1] ?? '';
  const paths = new Set<string>();
  for (const line of section.split('\n')) {
    const m = /^\s*[-*]\s+(?:\[[ x]\]\s+)?`(\/[^`]*)`/.exec(line);
    if (m) paths.add(m[1]!);
  }
  return paths;
}

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Every public route: static pages plus published database items. Sorted, unique. */
export async function getPublicRoutes(
  db: PrismaClient = defaultPrisma,
  opts: { showPrices?: boolean; noindex?: Set<string> } = {},
): Promise<PublicRoute[]> {
  const now = new Date();
  const noindex = opts.noindex ?? noindexPaths();
  const [tours, parks, kiliRoutes, posts, pages] = await Promise.all([
    db.tour.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.park.findMany({ select: { slug: true, updatedAt: true } }),
    db.kilimanjaroRoute.findMany({ select: { slug: true, updatedAt: true } }),
    // Same rule as the public blog API: published and not scheduled for the future.
    db.blogPost.findMany({ where: { published: true, publishedAt: { lte: now } }, select: { slug: true, updatedAt: true } }),
    // Legal pages and the client's own text pages (About, Our Story, ...): published rows only.
    db.page.findMany({ where: { published: true, slug: { in: [...LEGAL_SLUGS, ...CLIENT_TEXT_SLUGS] } }, select: { slug: true, updatedAt: true } }),
  ]);
  const routes: Omit<PublicRoute, 'noindex'>[] = [
    ...STATIC_PUBLIC_PATHS.map((path) => ({ path, lastmod: null })),
    ...(opts.showPrices ? PRICED_PATHS.map((path) => ({ path, lastmod: null })) : []),
    ...tours.map((t) => ({ path: `/safaris/${t.slug}`, lastmod: day(t.updatedAt) })),
    ...parks.map((p) => ({ path: `/parks/${p.slug}`, lastmod: day(p.updatedAt) })),
    ...kiliRoutes.map((r) => ({ path: `/kilimanjaro/routes/${r.slug}`, lastmod: day(r.updatedAt) })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: day(p.updatedAt) })),
    ...pages.map((p) => ({ path: `/${p.slug}`, lastmod: day(p.updatedAt) })),
  ];
  const seen = new Set<string>();
  return routes
    .filter((r) => !isClientOnly(r.path) && !seen.has(r.path) && seen.add(r.path))
    .map((r) => ({ ...r, noindex: noindex.has(r.path) }))
    .sort((a, b) => a.path.localeCompare(b.path));
}
