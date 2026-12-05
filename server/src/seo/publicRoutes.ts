// The list of public, indexable routes. One source for both the prerenderer and the sitemap,
// so the two can never drift (see seo/sitemap.ts and scripts/prerender.mjs).
import type { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../lib/prisma.ts';
import { LEGAL_SLUGS } from '../routes/site.ts';

export interface PublicRoute {
  /** Path without trailing slash ("/" for home). */
  path: string;
  /** ISO date of the last content change, when the page is backed by a database row. */
  lastmod: string | null;
}

/** Static pages that are always public (their content lives in code, not the database). */
export const STATIC_PUBLIC_PATHS = [
  '/',
  '/safaris',
  '/parks',
  '/kilimanjaro',
  '/zanzibar',
  '/rate-guide',
  '/plan-my-safari',
  '/book',
  '/blog',
  '/about',
  '/why-us',
  '/reviews',
  '/faq',
  '/travel-info',
  '/contact',
  '/photo-credits',
] as const;

/**
 * Routes rendered only in the browser: never prerendered, never in the sitemap. Prefix match.
 * Admin, search results, the unsubscribe link target and booking confirmations depend on the
 * visitor's session or query string and are noindex.
 */
export const CLIENT_ONLY_PREFIXES = ['/admin', '/search', '/newsletter/unsubscribe', '/book/confirmation'] as const;

export const isClientOnly = (path: string) =>
  CLIENT_ONLY_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

const day = (d: Date) => d.toISOString().slice(0, 10);

/** Every public route: static pages plus published database items. Sorted, unique. */
export async function getPublicRoutes(db: PrismaClient = defaultPrisma): Promise<PublicRoute[]> {
  const now = new Date();
  const [tours, parks, kiliRoutes, posts, legal] = await Promise.all([
    db.tour.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.park.findMany({ select: { slug: true, updatedAt: true } }),
    db.kilimanjaroRoute.findMany({ select: { slug: true, updatedAt: true } }),
    // Same rule as the public blog API: published and not scheduled for the future.
    db.blogPost.findMany({ where: { published: true, publishedAt: { lte: now } }, select: { slug: true, updatedAt: true } }),
    db.page.findMany({ where: { published: true, slug: { in: [...LEGAL_SLUGS] } }, select: { slug: true, updatedAt: true } }),
  ]);
  const routes: PublicRoute[] = [
    ...STATIC_PUBLIC_PATHS.map((path) => ({ path, lastmod: null })),
    ...tours.map((t) => ({ path: `/safaris/${t.slug}`, lastmod: day(t.updatedAt) })),
    ...parks.map((p) => ({ path: `/parks/${p.slug}`, lastmod: day(p.updatedAt) })),
    ...kiliRoutes.map((r) => ({ path: `/kilimanjaro/routes/${r.slug}`, lastmod: day(r.updatedAt) })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: day(p.updatedAt) })),
    ...legal.map((p) => ({ path: `/${p.slug}`, lastmod: day(p.updatedAt) })),
  ];
  const seen = new Set<string>();
  return routes
    .filter((r) => !isClientOnly(r.path) && !seen.has(r.path) && seen.add(r.path))
    .sort((a, b) => a.path.localeCompare(b.path));
}
