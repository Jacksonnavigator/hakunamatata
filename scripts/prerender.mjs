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
const SHELL_DIRS = ['admin', 'search', 'newsletter/unsubscribe', 'book/confirmation'];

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
function checkPage(path, { html, head }, validateJsonLd) {
  const problems = [];
  if (!/<h1[\s>]/.test(html)) problems.push('no <h1> in the rendered page');
  if (/aria-busy="true"/.test(html)) problems.push('a loading skeleton is still showing (data missing)');
  if (/<!--\$\?-->|<!--\$!-->/.test(html)) problems.push('a Suspense boundary did not finish rendering');
  if (!/<title[^>]*>[^<]+<\/title>/.test(head)) problems.push('no <title>');
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(head)) problems.push('no meta description');
  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(head);
  if (path === NOT_FOUND_PATH && !noindex) problems.push('the 404 page must be noindex');
  if (path !== NOT_FOUND_PATH) {
    if (noindex) problems.push('page is noindex but listed in the sitemap');
    if (!/<link[^>]+rel="canonical"/.test(head)) problems.push('no canonical link');
    if (!/<meta[^>]+property="og:image"/.test(head)) problems.push('no og:image');
  }
  for (const m of head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    for (const p of validateJsonLd(m[1])) problems.push(`JSON-LD: ${p}`);
  }
  if (problems.length) fail(`${path}: ${problems.join('; ')}`);
}

function inject(template, { head, html, path, state, overlay }) {
  const data = `<script id="__PRERENDER__" type="application/json">${escapeScriptJson({ path, overlay, state })}</script>`;
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>\n    ${data}`);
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

    const { render, validateJsonLd } = await import(pathToFileURL(entry).href);
    const written = [];
    let passes = 0;
    for (const path of prerenderTargets(routes)) {
      const result = await render(path, { apiBase, origin: SITE_URL });
      checkPage(path, result, validateJsonLd);
      const file = join(dist, fileFor(path));
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, inject(template, { ...result, path }));
      written.push(path);
      passes += result.passes;
    }

    for (const dir of SHELL_DIRS) {
      mkdirSync(join(dist, dir), { recursive: true });
      writeFileSync(join(dist, dir, 'index.html'), shell);
    }
    writeFileSync(join(dist, 'sitemap.xml'), sitemapXml(routes, SITE_URL));
    writeFileSync(join(dist, 'robots.txt'), robotsTxt(SITE_URL));

    // The sitemap must list exactly the pages written (minus the 404 page).
    const inSitemap = sitemapPaths(readFileSync(join(dist, 'sitemap.xml'), 'utf8'), SITE_URL).sort();
    const pages = written.filter((p) => p !== NOT_FOUND_PATH).sort();
    if (JSON.stringify(inSitemap) !== JSON.stringify(pages)) {
      fail(`sitemap and prerendered pages differ: only in sitemap [${inSitemap.filter((p) => !pages.includes(p))}], only prerendered [${pages.filter((p) => !inSitemap.includes(p))}]`);
    }
    const seconds = ((performance.now() - t0) / 1000).toFixed(1);
    console.log(
      `[prerender] ${written.length} pages written (${pages.length} in sitemap.xml + 404.html) in ${seconds}s, ` +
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

