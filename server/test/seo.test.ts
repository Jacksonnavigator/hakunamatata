import { describe, expect, it } from 'vitest';
import { prisma } from '../src/lib/prisma.ts';
import { CLIENT_ONLY_PREFIXES, getPublicRoutes, noindexPaths } from '../src/seo/publicRoutes.ts';
import { indexable, NOT_FOUND_PATH, prerenderTargets, robotsTxt, sitemapPaths, sitemapXml } from '../src/seo/sitemap.ts';
import { api, env } from './helpers.ts';

const SITE = 'https://www.example.com';

describe('public route list (prerender + sitemap)', () => {
  it('prerendered pages and sitemap entries are identical (the 404 page and noindex pages aside)', async () => {
    const routes = await getPublicRoutes(undefined, { noindex: new Set(['/our-guides']) });
    const noindexed = routes.filter((r) => r.noindex).map((r) => r.path);
    expect(noindexed).toEqual(['/our-guides']);
    const prerendered = prerenderTargets(routes).filter((p) => p !== NOT_FOUND_PATH && !noindexed.includes(p)).sort();
    expect(prerenderTargets(routes)).toContain('/our-guides'); // still built, with noindex
    const inSitemap = sitemapPaths(sitemapXml(routes, SITE), SITE).sort();
    expect(inSitemap).toEqual(prerendered);
    expect(prerenderTargets(routes)).toContain(NOT_FOUND_PATH);
    expect(new Set(prerendered).size).toBe(prerendered.length);
  });

  it('lists published items only and never admin, search or other client-only pages', async () => {
    const routes = await getPublicRoutes();
    const paths = routes.map((r) => r.path);
    for (const prefix of CLIENT_ONLY_PREFIXES) expect(paths.some((p) => p === prefix || p.startsWith(`${prefix}/`))).toBe(false);

    const tours = await prisma.tour.findMany({ select: { slug: true, published: true } });
    for (const t of tours) expect(paths.includes(`/safaris/${t.slug}`)).toBe(t.published);
    const posts = await prisma.blogPost.findMany({ select: { slug: true, published: true, publishedAt: true } });
    for (const p of posts) expect(paths.includes(`/blog/${p.slug}`)).toBe(p.published && p.publishedAt <= new Date());
  });

  it('drops a tour from both lists as soon as it is unpublished', async () => {
    const tour = await prisma.tour.findFirstOrThrow({ where: { published: true } });
    await prisma.tour.update({ where: { id: tour.id }, data: { published: false } });
    try {
      const routes = await getPublicRoutes();
      expect(prerenderTargets(routes)).not.toContain(`/safaris/${tour.slug}`);
      expect(sitemapPaths(sitemapXml(routes, SITE), SITE)).not.toContain(`/safaris/${tour.slug}`);
    } finally {
      await prisma.tour.update({ where: { id: tour.id }, data: { published: true } });
    }
  });

  it('GET /api/seo/routes returns the same list, uncached', async () => {
    const res = await api().get('/api/seo/routes');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.data).toEqual(await getPublicRoutes(undefined, { showPrices: env.SHOW_PRICES }));
  });

  it('includes every page of the final page list and drops /rate-guide while prices are hidden', async () => {
    const hidden = (await getPublicRoutes(undefined, { showPrices: false })).map((r) => r.path);
    for (const path of [
      '/northern-circuit', '/southern-circuit', '/why-us', '/our-guides', '/our-safari-vehicles', '/tailor-made',
      '/our-story', '/responsible-tourism', '/camping-safaris', '/cultural-experiences', '/about',
      '/privacy', '/terms', '/cancellation-policy',
    ]) expect(hidden, path).toContain(path);
    expect(hidden).not.toContain('/rate-guide');
    expect((await getPublicRoutes(undefined, { showPrices: true })).map((r) => r.path)).toContain('/rate-guide');
  });

  it('lists the client text pages only while their Page row is published', async () => {
    const row = await prisma.page.findUniqueOrThrow({ where: { slug: 'camping-safaris' } });
    await prisma.page.update({ where: { id: row.id }, data: { published: false } });
    try {
      expect((await getPublicRoutes()).map((r) => r.path)).not.toContain('/camping-safaris');
    } finally {
      await prisma.page.update({ where: { id: row.id }, data: { published: true } });
    }
  });

  it('reads the noindex list from CONTENT_TODO.md and leaves those pages out of the sitemap', () => {
    const md = ['# x', '## Noindex until confirmed', 'intro text', '- `/our-guides` (names pending)', '- [ ] `/our-safari-vehicles`', '## Next', '- `/not-this`'].join('\n');
    expect([...noindexPaths(md)]).toEqual(['/our-guides', '/our-safari-vehicles']);
    expect(noindexPaths('# nothing here').size).toBe(0);
    const routes = [{ path: '/', lastmod: null, noindex: false }, { path: '/our-guides', lastmod: null, noindex: true }];
    expect(indexable(routes).map((r) => r.path)).toEqual(['/']);
    expect(sitemapPaths(sitemapXml(routes, SITE), SITE)).toEqual(['/']);
  });

  it('builds a valid sitemap and a robots.txt that points to it', () => {
    const xml = sitemapXml([{ path: '/', lastmod: null, noindex: false }, { path: '/blog/a&b', lastmod: '2026-12-01', noindex: false }], SITE);
    expect(xml).toContain('<loc>https://www.example.com/</loc>');
    expect(xml).toContain('<loc>https://www.example.com/blog/a&amp;b</loc>');
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>');
    const robots = robotsTxt(SITE);
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /search');
    expect(robots).toContain('Sitemap: https://www.example.com/sitemap.xml');
  });
});
