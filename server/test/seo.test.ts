import { describe, expect, it } from 'vitest';
import { prisma } from '../src/lib/prisma.ts';
import { CLIENT_ONLY_PREFIXES, getPublicRoutes } from '../src/seo/publicRoutes.ts';
import { NOT_FOUND_PATH, prerenderTargets, robotsTxt, sitemapPaths, sitemapXml } from '../src/seo/sitemap.ts';
import { api } from './helpers.ts';

const SITE = 'https://www.example.com';

describe('public route list (prerender + sitemap)', () => {
  it('prerendered pages and sitemap entries are identical (the 404 page aside)', async () => {
    const routes = await getPublicRoutes();
    const prerendered = prerenderTargets(routes).filter((p) => p !== NOT_FOUND_PATH).sort();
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
    expect(res.body.data).toEqual(await getPublicRoutes());
  });

  it('builds a valid sitemap and a robots.txt that points to it', () => {
    const xml = sitemapXml([{ path: '/', lastmod: null }, { path: '/blog/a&b', lastmod: '2026-12-01' }], SITE);
    expect(xml).toContain('<loc>https://www.example.com/</loc>');
    expect(xml).toContain('<loc>https://www.example.com/blog/a&amp;b</loc>');
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>');
    const robots = robotsTxt(SITE);
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /search');
    expect(robots).toContain('Sitemap: https://www.example.com/sitemap.xml');
  });
});
