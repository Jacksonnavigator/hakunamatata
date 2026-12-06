// Pure helpers shared by the prerender script (scripts/prerender.mjs) and the tests.
// No database access here: the input is the route list from getPublicRoutes().
import type { PublicRoute } from './publicRoutes.ts';

/** Path of the prerendered Not Found page (written as 404.html, noindex, never in the sitemap). */
export const NOT_FOUND_PATH = '/404';

/** Pages the prerenderer writes: every public route plus the 404 page. */
export function prerenderTargets(routes: PublicRoute[]): string[] {
  return [...routes.map((r) => r.path), NOT_FOUND_PATH];
}

const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const absolute = (siteUrl: string, path: string) => `${siteUrl.replace(/\/$/, '')}${path === '/' ? '/' : path}`;

/** Routes that belong in the sitemap: everything except pages marked noindex. */
export const indexable = (routes: PublicRoute[]) => routes.filter((r) => !r.noindex);

/** sitemap.xml for the given routes (noindex pages are left out). */
export function sitemapXml(routes: PublicRoute[], siteUrl: string): string {
  const urls = indexable(routes)
    .map((r) => `  <url>\n    <loc>${xmlEscape(absolute(siteUrl, r.path))}</loc>${r.lastmod ? `\n    <lastmod>${r.lastmod}</lastmod>` : ''}\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Paths listed in a sitemap.xml (inverse of sitemapXml), used to check the build output. */
export function sitemapPaths(xml: string, siteUrl: string): string[] {
  const origin = siteUrl.replace(/\/$/, '');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    const url = (m[1] ?? '').replace(/&amp;/g, '&');
    const path = url.startsWith(origin) ? url.slice(origin.length) : url;
    return path === '' ? '/' : path;
  });
}

/** robots.txt: everything public is crawlable except the client-only pages; points to the sitemap. */
export function robotsTxt(siteUrl: string): string {
  return ['User-agent: *', 'Disallow: /admin', 'Disallow: /search', 'Disallow: /book/confirmation', 'Disallow: /newsletter/unsubscribe', '', `Sitemap: ${absolute(siteUrl, '/sitemap.xml')}`, ''].join('\n');
}
