// Site search over published tours, parks, Kilimanjaro routes and blog posts.
// Validated, length-limited and result-limited. Matching is a case-insensitive substring match
// (SQLite LIKE is case-insensitive for ASCII; on PostgreSQL add `mode: 'insensitive'`).
import { Router } from 'express';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { SEARCH_LIMITS, searchQuery } from '../shared/forms.ts';

export type SearchKind = 'tour' | 'park' | 'route' | 'post';
export interface SearchResult {
  kind: SearchKind;
  title: string;
  summary: string;
  url: string;
}

/** Splits the query into up to 5 distinct terms; every term must match (AND), in any field (OR). */
export const searchTerms = (q: string): string[] =>
  // LIKE wildcards (% and _) and backslashes are treated as separators: Prisma does not escape them
  // in `contains` on SQLite, so a search for "%" would otherwise match everything.
  [...new Set(q.toLowerCase().replace(/[%_\\]/g, ' ').split(/\s+/).filter((t) => t.length >= SEARCH_LIMITS.min))].slice(0, 5);

const anyField = (fields: string[], term: string) => ({ OR: fields.map((f) => ({ [f]: { contains: term } })) });

export const searchRouter = Router();

searchRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q } = searchQuery.parse(req.query);
    const terms = searchTerms(q);
    res.set('Cache-Control', 'no-store');
    if (q.length < SEARCH_LIMITS.min || terms.length === 0) {
      res.json({ data: [], meta: { q, count: 0, tooShort: true, minLength: SEARCH_LIMITS.min } });
      return;
    }
    const all = (fields: string[]) => ({ AND: terms.map((t) => anyField(fields, t)) });
    const take = SEARCH_LIMITS.perType;

    const [tours, parks, routes, posts] = await Promise.all([
      prisma.tour.findMany({
        where: { published: true, ...all(['title', 'summary', 'description']) },
        select: { slug: true, title: true, summary: true },
        orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
        take,
      }),
      prisma.park.findMany({
        where: all(['name', 'summary', 'description']),
        select: { slug: true, name: true, summary: true },
        orderBy: { sortOrder: 'asc' },
        take,
      }),
      prisma.kilimanjaroRoute.findMany({
        where: all(['name', 'summary', 'description']),
        select: { slug: true, name: true, summary: true },
        orderBy: { sortOrder: 'asc' },
        take,
      }),
      prisma.blogPost.findMany({
        where: { published: true, publishedAt: { lte: new Date() }, ...all(['title', 'excerpt', 'body', 'category']) },
        select: { slug: true, title: true, excerpt: true },
        orderBy: { publishedAt: 'desc' },
        take,
      }),
    ]);

    // Title matches first within each group.
    const titleFirst = (r: SearchResult) => (terms.every((t) => r.title.toLowerCase().includes(t)) ? 0 : 1);
    const group = (rows: SearchResult[]) => rows.sort((a, b) => titleFirst(a) - titleFirst(b));
    const data: SearchResult[] = [
      ...group(tours.map((t) => ({ kind: 'tour' as const, title: t.title, summary: t.summary, url: `/safaris/${t.slug}` }))),
      ...group(parks.map((p) => ({ kind: 'park' as const, title: p.name, summary: p.summary, url: `/parks/${p.slug}` }))),
      ...group(routes.map((r) => ({ kind: 'route' as const, title: r.name, summary: r.summary, url: `/kilimanjaro/routes/${r.slug}` }))),
      ...group(posts.map((p) => ({ kind: 'post' as const, title: p.title, summary: p.excerpt, url: `/blog/${p.slug}` }))),
    ];
    res.json({ data, meta: { q, count: data.length, tooShort: false, minLength: SEARCH_LIMITS.min } });
  }),
);
