// Build-time prerenderer: writes one HTML file per public route into client/dist, plus 404.html,
// sitemap.xml, robots.txt and an app shell for client-only routes. No dependencies beyond the app's own.
//
// Runs after `vite build` (client) and `vite build --ssr src/entry-server.tsx` (server bundle).
// Route list: GET /api/seo/routes (published items only), the same list the sitemap is built from.
// API: starts its own instance (no --watch) on PRERENDER_API_PORT (default 4200), or uses API_URL.
// If the API is unreachable or any request fails, the build fails: an empty page is never written.
//
// Usage: node scripts/prerender.mjs [--dist=client/dist]
// Env:   SITE_URL  public origin for canonical/OG/sitemap URLs (default: the client's fallback)
//        API_URL   use a running API instead of starting one
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startApi } from './lib/e2e-stack.mjs';
import { NOT_FOUND_PATH, prerenderTargets, robotsTxt, sitemapPaths, sitemapXml } from '../server/src/seo/sitemap.ts';
import { isClientOnly } from '../server/src/seo/publicRoutes.ts';

// Production React on the server (faster, same output). Set before the SSR bundle loads React.
process.env.NODE_ENV ??= 'production';

const root = fileURLToPath(new URL('..', import.meta.url));
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const dist = join(root, arg('dist') ?? 'client/dist');
const ssrDir = join(root, arg('ssr') ?? 'client/dist-ssr');
const DEFAULT_SITE_URL = 'https://hakunamatata-tanzania.com'; // keep in sync with client/src/config/site.ts
const SITE_URL = (process.env.SITE_URL || process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

/** Client-only routes that get a copy of the app shell so static hosts can serve them directly. */
const SHELL_DIRS = process.env.VITE_PUBLIC_STATIC === 'true'
  ? ['search', 'newsletter/unsubscribe', 'book/confirmation']
  : ['admin', 'search', 'newsletter/unsubscribe', 'book/confirmation'];

class BuildError extends Error {}
const fail = (msg) => {
  throw new BuildError(msg);
};

const fileFor = (path) => (path === '/' ? 'index.html' : path === NOT_FOUND_PATH ? '404.html' : `${path.slice(1)}/index.html`);

const LS = new RegExp(String.fromCharCode(0x2028), "g");
const PS = new RegExp(String.fromCharCode(0x2029), "g");
const escapeScriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029');

async function getJson(url) {
  let res;
  try {
    res = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (err) {
    fail(`API unreachable at ${url}: ${err.cause?.code ?? err.message}`);
  }
  if (!res.ok) fail(`API error from ${url}: HTTP ${res.status}`);
  return res.json();
}

/** Checks on a rendered page. Any problem fails the build. */
function checkPage(path, { html, head }, validateJsonLd, { noindexRoute, pricesHidden }) {
  const problems = [];
  if (!/<h1[\s>]/.test(html)) problems.push('no <h1> in the rendered page');
  if (/aria-busy="true"/.test(html)) problems.push('a loading skeleton is still showing (data missing)');
  if (/<!--\$\?-->|<!--\$!-->/.test(html)) problems.push('a Suspense boundary did not finish rendering');
  if (!/<title[^>]*>[^<]+<\/title>/.test(head)) problems.push('no <title>');
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(head)) problems.push('no meta description');
  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(head);
  if (path === NOT_FOUND_PATH && !noindex) problems.push('the 404 page must be noindex');
  if (path !== NOT_FOUND_PATH) {
    if (noindex && !noindexRoute) problems.push('page is noindex but listed in the sitemap');
    if (!/<link[^>]+rel="canonical"/.test(head)) problems.push('no canonical link');
    if (!/<meta[^>]+property="og:image"/.test(head)) problems.push('no og:image');
  }
  for (const m of head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    for (const p of validateJsonLd(m[1])) problems.push(`JSON-LD: ${p}`);
  }
  if (problems.length) fail(`${path}: ${problems.join('; ')}`);
}

function inject(template, { head, html, path, state, overlay, noindexRoute }) {
  // Pages marked noindex in CONTENT_TODO.md (unconfirmed placeholders): built, but not indexed.
  if (noindexRoute) head = `<meta name="robots" content="noindex" />
    ${head}`;
  const data = `<script id="__PRERENDER__" type="application/json">${escapeScriptJson({ path, overlay, state })}</script>`;
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>\n    ${data}`);
}

/** Currency symbols with amounts, USD, and "from <amount>" prices (the same rule as scripts/check-pages.mjs). */
const MONEY = /[$€£]\s?\d|\bUSD\b|US\$|\b(?:US dollars?\s*\d|\d[\d,.]*\s*US dollars?)\b|\b(?:starts? from|from)\s*(?:US)?\$?\s?\d[\d,]*\s*(?:per person|pp\b)/i;
const PRICE_FIELDS = /"(fromPriceUsd|priceConfirmed|pricePerPersonDayUsd|totalEstimateUsd|depositUsd|depositPercent|estimate|estimateLowUsd|estimateHighUsd|bankTransfer|cardPayments|offers|price|priceCurrency)"\s*:/;

/** Price scan of a written HTML file: visible text, head tags, JSON-LD and the embedded data. */
function priceProblems(file, text) {
  const problems = [];
  const money = MONEY.exec(text);
  if (money) problems.push(`money text "${text.slice(Math.max(0, money.index - 40), money.index + 40).replace(/\s+/g, ' ')}"`);
  const field = PRICE_FIELDS.exec(text);
  if (field) problems.push(`price field ${field[1]}`);
  if (/"@type":"(?:Offer|AggregateOffer)"/.test(text)) problems.push('Offer in JSON-LD');
  return problems.map((p) => `${file}: ${p}`);
}

async function main() {
  const t0 = performance.now();
  if (!existsSync(join(dist, 'index.html'))) fail(`${dist}/index.html not found: run vite build first`);
  const entry = join(ssrDir, 'entry-server.js');
  if (!existsSync(entry)) fail(`${entry} not found: run vite build --ssr src/entry-server.tsx first`);
  if (!process.env.SITE_URL) console.warn(`[prerender] SITE_URL is not set; using ${SITE_URL}. Set it for production builds.`);

  // The pristine Vite output is kept as the app shell; re-running the prerenderer starts from it.
  const shellPath = join(dist, 'spa-fallback.html');
  if (!existsSync(shellPath)) {
    const original = readFileSync(join(dist, 'index.html'), 'utf8');
    if (original.includes('id="__PRERENDER__"')) fail('dist/index.html is already prerendered and the shell is missing: rebuild the client');
    // Client-only routes are noindex (admin, search, unsubscribe, booking confirmation).
    writeFileSync(shellPath, original.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>'));
  }
  const shell = readFileSync(shellPath, 'utf8');
  const template = shell.replace(/\s*<meta name="robots" content="noindex" \/>/, '');

  let api;
  let apiBase = process.env.API_URL?.replace(/\/$/, '');
  if (apiBase) {
    await getJson(`${apiBase}/api/health`);
  } else {
    try {
      api = await startApi({ port: Number(process.env.PRERENDER_API_PORT ?? 4200), name: 'prerender' });
    } catch (err) {
      fail(`could not start the API for prerendering: ${err.message}`);
    }
    apiBase = api.url;
  }

  try {
    const { data: routes } = await getJson(`${apiBase}/api/seo/routes`);
    if (!Array.isArray(routes) || routes.length === 0) fail('the API returned no public routes');
    const leaked = routes.filter((r) => isClientOnly(r.path));
    if (leaked.length) fail(`client-only routes in the route list: ${leaked.map((r) => r.path).join(', ')}`);

    // The build follows the server's SHOW_PRICES setting (the API reports it).
    const { data: siteInfo } = await getJson(`${apiBase}/api/site`);
    const pricesHidden = siteInfo?.showPrices !== true;
    if (pricesHidden && routes.some((r) => r.path === '/rate-guide')) fail('/rate-guide is in the route list while prices are hidden');

    const { render, validateJsonLd } = await import(pathToFileURL(entry).href);
    const noindexRoutes = new Set(routes.filter((r) => r.noindex).map((r) => r.path));
    const written = [];
    let passes = 0;
    for (const path of prerenderTargets(routes)) {
      const result = await render(path, { apiBase, origin: SITE_URL });
      const noindexRoute = noindexRoutes.has(path);
      checkPage(path, result, validateJsonLd, { noindexRoute, pricesHidden });
      const page = inject(template, { ...result, path, noindexRoute });
      if (pricesHidden) {
        const problems = priceProblems(fileFor(path), page);
        if (problems.length) fail(`price scan: ${problems.join('; ')}`);
      }
      const file = join(dist, fileFor(path));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, page);
      written.push(path);
      passes += result.passes;
    }

    for (const dir of SHELL_DIRS) {
      mkdirSync(join(dist, dir), { recursive: true });
      writeFileSync(join(dist, dir, 'index.html'), shell);
    }
    // While prices are hidden, /rate-guide is not a page: a permanent redirect to Plan My Safari.
    // _redirects is the host rule (Netlify/Cloudflare Pages format; scripts/serve-dist.mjs reads it);
    // the small page is a fallback for hosts that ignore it (noindex, canonical to the target).
    const redirectRules = pricesHidden ? [['/rate-guide', '/plan-my-safari']] : [];
    writeFileSync(join(dist, '_redirects'), redirectRules.map(([from, to]) => `${from} ${to} 301`).join('\n') + (redirectRules.length ? '\n' : ''));
    for (const [from, to] of redirectRules) {
      const target = `${SITE_URL}${to}`;
      mkdirSync(join(dist, from.slice(1)), { recursive: true });
      writeFileSync(
        join(dist, from.slice(1), 'index.html'),
        `<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8" />\n<title>Moved</title>\n<meta name="robots" content="noindex" />\n<link rel="canonical" href="${target}" />\n<meta http-equiv="refresh" content="0; url=${to}" />\n</head>\n<body><p>This page has moved: <a href="${to}">${to}</a></p></body>\n</html>\n`,
      );
    }
    writeFileSync(join(dist, 'sitemap.xml'), sitemapXml(routes, SITE_URL));
    writeFileSync(join(dist, 'robots.txt'), robotsTxt(SITE_URL));

    // The sitemap must list exactly the pages written (minus the 404 page).
    const inSitemap = sitemapPaths(readFileSync(join(dist, 'sitemap.xml'), 'utf8'), SITE_URL).sort();
    const pages = written.filter((p) => p !== NOT_FOUND_PATH && !noindexRoutes.has(p)).sort();
    if (JSON.stringify(inSitemap) !== JSON.stringify(pages)) {
      fail(`sitemap and prerendered pages differ: only in sitemap [${inSitemap.filter((p) => !pages.includes(p))}], only prerendered [${pages.filter((p) => !inSitemap.includes(p))}]`);
    }
    const seconds = ((performance.now() - t0) / 1000).toFixed(1);
    console.log(
      `[prerender] ${written.length} pages written (${pages.length} in sitemap.xml, ${noindexRoutes.size} noindex, + 404.html) in ${seconds}s, ` +
        `price scan ${pricesHidden ? `clean over ${written.length} HTML files (SHOW_PRICES off)` : 'skipped (SHOW_PRICES on)'}, ` +
        `${(passes / written.length).toFixed(1)} render passes per page; app shell for ${SHELL_DIRS.map((d) => `/${d}`).join(', ')}; site ${SITE_URL}`,
    );
  } finally {
    api?.stop();
  }
}

main().catch((err) => {
  console.error(`\n[prerender] BUILD FAILED: ${err instanceof BuildError ? err.message : err.stack}`);
  process.exit(1);
});

