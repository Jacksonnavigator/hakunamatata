// Crawls the running site in headless Chrome (DevTools protocol, no npm dependencies) and checks:
//  - every internal link resolves to a real page (not the 404 page) and #hash targets exist
//  - no console errors/warnings, uncaught exceptions or failed requests on valid pages
//  - one <h1>, a <title>, meta description and canonical on every page
//  - no horizontal overflow at 375, 768 and 1440px
//  - unknown or malformed slugs render the 404 page
//  - while prices are hidden (SHOW_PRICES off): no currency symbol, USD or "from" price in any page's
//    text, title, meta/Open Graph tags or JSON-LD, nor in any public API response the pages loaded;
//    /rate-guide redirects to /plan-my-safari and nothing links to it
//  - while draft labels are off (share mode, SHOW_DRAFT_LABELS=false): no draft phrase ("to be confirmed",
//    "placeholder", "needs client photo", "TODO", "sample review", "[response time", "name to be confirmed")
//    and no bracketed note in any page's text, title, meta or JSON-LD, nor in the public API responses
//  - 0 hydration warnings (run against the prerendered build: scripts/serve-dist.mjs); unique title and
//    description on every indexable page
// Usage: node scripts/check-pages.mjs [baseUrl] [--screenshots=dir] [--delay-chunks=ms [--delay-only=regex]]
// --delay-chunks holds JS chunks (every one except the entry script, or only those whose path matches
// --delay-only) for ms milliseconds, so lazy chunks arrive after hydration has started. Regression run
// for React #421 (a data refresh reaching a lazy boundary that has not hydrated yet):
//   --delay-chunks=2500 --delay-only=NewsletterSignup
// Requires Chrome or Edge installed (set CHROME_PATH to override) and the dev or preview server running.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchPage, sleep } from './lib/cdp.mjs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:5173').replace(/\/$/, '');
const shotDir = args.find((a) => a.startsWith('--screenshots='))?.split('=')[1];
const chunkDelay = Number(args.find((a) => a.startsWith('--delay-chunks='))?.split('=')[1] ?? 0);
const delayOnly = args.find((a) => a.startsWith('--delay-only='))?.slice('--delay-only='.length);
const WIDTHS = [375, 768, 1440];
const MUST_404 = [
  '/this-page-does-not-exist',
  '/safaris/no-such-tour',
  '/safaris/Bad_Slug',
  '/parks/atlantis',
  '/kilimanjaro/routes/no-such-route',
  '/book/confirmation/HMT-AAAAAAAAAA',
  '/book/confirmation/not-a-reference',
  '/blog/no-such-post',
  '/blog/Bad_Slug',
];
// Pages not linked from the navigation (reached from emails or the search box).
// Query-string states (filters, tabs, planner prefill) are not crawled from links, so list them here.
const EXTRA_START = [
  '/search?q=serengeti',
  '/newsletter/unsubscribe?token=' + 'A'.repeat(43),
  '/safaris?duration=day-trip',
  '/safaris?category=SAFARI&duration=4-7&budget=over-3000&style=MIDRANGE',
  '/safaris?park=serengeti',
  '/safaris?category=ZANZIBAR&duration=day-trip', // no results state
  '/parks?circuit=southern',
  '/parks?circuit=western',
  '/parks?circuit=coastal',
  '/?trips=kilimanjaro',
  '/plan-my-safari?interest=KILIMANJARO&month=2027-02',
];
const SCREENSHOT_PATHS = ['/', '/safaris', '/safaris/serengeti-6-day-safari', '/parks/serengeti', '/kilimanjaro/routes/lemosho', '/zanzibar', '/rate-guide', '/plan-my-safari', '/book'];

const page = await launchPage();

let delayedLoads = 0;
if (chunkDelay > 0) {
  const html = await fetch(`${base}/`).then((r) => r.text());
  const entry = html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/)?.[1];
  if (!entry) throw new Error('--delay-chunks: entry script not found in the page HTML');
  await page.send('Fetch.enable', { patterns: [{ urlPattern: '*/assets/*.js', requestStage: 'Request' }] });
  page.on(({ method, params }) => {
    if (method !== 'Fetch.requestPaused') return;
    const { requestId, request } = params;
    const path = new URL(request.url).pathname;
    if (path === entry || (delayOnly && !new RegExp(delayOnly).test(path))) {
      page.send('Fetch.continueRequest', { requestId }).catch(() => {});
      return;
    }
    // Served by the checker after the delay with Cache-Control: no-store, so the browser requests the
    // delayed chunk again on every page load while everything else stays cached (keeps the crawl fast).
    delayedLoads++;
    setTimeout(async () => {
      try {
        const res = await fetch(request.url);
        const body = Buffer.from(await res.arrayBuffer()).toString('base64');
        await page.send('Fetch.fulfillRequest', {
          requestId,
          responseCode: res.status,
          responseHeaders: [
            { name: 'Content-Type', value: res.headers.get('content-type') ?? 'text/javascript' },
            { name: 'Cache-Control', value: 'no-store' },
          ],
          body,
        });
      } catch {
        page.send('Fetch.continueRequest', { requestId }).catch(() => {});
      }
    }, chunkDelay);
  });
  console.log(`Delaying ${delayOnly ? `JS chunks matching /${delayOnly}/` : `every JS chunk except ${entry}`} by ${chunkDelay} ms`);
}

// ---------- price scan setup ----------
/** Currency symbols with amounts, USD, and "from <amount>" prices. */
const MONEY = /[$€£]\s?\d|\bUSD\b|US\$|\b(?:US dollars?\s*\d|\d[\d,.]*\s*US dollars?)\b|\b(?:starts? from|from)\s*(?:US)?\$?\s?\d[\d,]*\s*(?:per person|pp\b)/i;
const PRICE_FIELDS = /"(fromPriceUsd|priceConfirmed|pricePerPersonDayUsd|totalEstimateUsd|depositUsd|depositPercent|estimate|estimateLowUsd|estimateHighUsd|bankTransfer|cardPayments)"/;
const siteInfo = await fetch(`${base}/api/site`).then((r) => r.json()).catch(() => null);
const pricesHidden = siteInfo?.data?.showPrices !== true;
// ---------- draft phrase scan setup ----------
const draftsHidden = siteInfo?.data?.showDraftLabels === false;
const DRAFT = /to be confirmed|placeholder|needs client photo|\bTODO\b|sample review|\[response time|name to be confirmed/i;
/** Bracketed draft notes such as "[Retention periods ...]"; markdown links are not text a visitor reads. */
const BRACKETED = /\[(?![^\]]*\]\()[^\]\n]{2,}\]/;
const apiUrls = new Set();
// Fonts are self-hosted (client/public/fonts): every font request must stay on our own origin.
const fontRequests = { own: new Set(), thirdParty: new Set() };
page.on(({ method, params }) => {
  if (method === 'Network.requestWillBeSent') {
    try {
      const u = new URL(params.request.url);
      if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (params.type === 'Font' && u.origin !== new URL(base).origin)) fontRequests.thirdParty.add(u.href);
      else if (params.type === 'Font') fontRequests.own.add(u.pathname);
    } catch {
      /* non-URL request */
    }
    return;
  }
  if (method !== 'Network.responseReceived') return;
  try {
    const u = new URL(params.response.url);
    if (u.origin === new URL(base).origin && u.pathname.startsWith('/api/') && !u.pathname.startsWith('/api/admin')) apiUrls.add(u.pathname + u.search);
  } catch {
    /* non-URL response (data:, blob:) */
  }
});

async function inspect(path, width) {
  await page.load(base + path, { width });
  return page.evaluate(`(() => {
    const doc = document.documentElement;
    return {
      notFound: !!document.querySelector('[data-page="not-found"]'),
      h1: document.querySelectorAll('h1').length,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? '',
      robots: document.querySelector('meta[name="robots"]')?.content ?? '',
      hydrated: document.documentElement.dataset.hydrated ?? null,
      overflow: doc.scrollWidth - doc.clientWidth,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      duplicateIds: [...document.querySelectorAll('[id]')].map((e) => e.id).filter((id, i, all) => all.indexOf(id) !== i),
      // Everything a visitor or a crawler reads: text, title, meta and Open Graph tags, JSON-LD.
      priceText: [
        document.body.innerText,
        document.title,
        ...[...document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')].map((m) => m.content),
        ...[...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      ].join('\\n'),
      visibleText: [document.body.innerText, document.title, ...[...document.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')].map((m) => m.content)].join('\\n'),
    };
  })()`);
}

/**
 * At 375px, scrolls top / middle / bottom and reports any visible form control the floating
 * WhatsApp button overlaps. Returns [] when the button is not shown (WHATSAPP_NUMBER unset).
 */
async function whatsappOverlap() {
  await page.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  await sleep(300);
  const found = [];
  for (const pos of ['top', 'middle', 'bottom']) {
    const hits = await page.evaluate(`(async () => {
      const h = document.documentElement.scrollHeight;
      // Instant: the site uses smooth scrolling, and sampling mid-animation measures a transient frame, not where the reader stops.
      window.scrollTo({ top: '${pos}' === 'top' ? 0 : '${pos}' === 'middle' ? h / 2 - innerHeight / 2 : h, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 250));
      const btn = document.querySelector('[data-whatsapp]');
      if (!btn) return [];
      const s = getComputedStyle(btn);
      if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return [];
      const b = btn.getBoundingClientRect();
      return [...document.querySelectorAll('form button, form input:not([tabindex="-1"]), form textarea, form select, form a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => { const r = el.getBoundingClientRect(); return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; })
        .map((el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' (scroll ${pos})');
    })()`);
    found.push(...hits);
  }
  return found;
}

// ---------- crawl ----------
const results = new Map();
const queue = ['/', ...EXTRA_START];
const seen = new Set(queue);
const hashLinks = [];
const linkSources = new Map();

while (queue.length) {
  const path = queue.shift();
  console.error(`[check] ${results.size + 1}/${seen.size} ${path}`);
  const r = await inspect(path, 1440);
  const problems = [...page.problems];
  const overflow = { 1440: r.overflow };
  for (const w of [375, 768]) overflow[w] = (await inspect(path, w)).overflow;
  const whatsappOverlaps = await whatsappOverlap(); // page is still loaded at 768; re-checked at 375 inside
  results.set(path, { ...r, problems, overflow, whatsappOverlaps });

  for (const href of r.links) {
    let url;
    try { url = new URL(href, base + path); } catch { continue; }
    if (url.origin !== base) continue; // external
    if (url.pathname.startsWith('/api') || url.pathname.startsWith('/images')) continue;
    if (url.hash) hashLinks.push({ from: path, path: url.pathname, hash: url.hash.slice(1) });
    if (!linkSources.has(url.pathname)) linkSources.set(url.pathname, path);
    if (!seen.has(url.pathname)) {
      seen.add(url.pathname);
      queue.push(url.pathname);
    }
  }
}

const failures = [];
const hydrationWarnings = [];
const seenMeta = new Map();
// React's hydration mismatch messages (development: "did not match" / "Hydration failed"; production:
// errors #418, #423, #425), plus the [hydration] report from onRecoverableError in main.tsx.
const HYDRATION = /hydrat|did not match|Minified React error #(418|421|423|425)|\[hydration\]/i;
for (const [path, r] of results) {
  if (r.notFound) failures.push(`BROKEN LINK ${path} (linked from ${linkSources.get(path)})`);
  for (const p of r.problems) failures.push(`${path}: ${p}`);
  if (r.h1 !== 1) failures.push(`${path}: expected 1 <h1>, found ${r.h1}`);
  if (!r.title) failures.push(`${path}: missing <title>`);
  if (r.description.length < 20) failures.push(`${path}: missing/short meta description`);
  const indexable = !r.robots.includes('noindex');
  if (indexable && !r.canonical) failures.push(`${path}: missing canonical`);
  for (const p of r.problems) if (HYDRATION.test(p)) hydrationWarnings.push(`${path}: ${p.slice(0, 200)}`);
  if (indexable && !path.includes('?')) {
    for (const [kind, value] of [['title', r.title], ['description', r.description]]) {
      const key = `${kind}:${value}`;
      if (seenMeta.has(key)) failures.push(`${path}: same ${kind} as ${seenMeta.get(key)}`);
      else seenMeta.set(key, path);
    }
  }
  for (const w of WIDTHS) if (r.overflow[w] > 0) failures.push(`${path}: horizontal overflow ${r.overflow[w]}px at ${w}px`);
  for (const id of new Set(r.duplicateIds)) failures.push(`${path}: duplicate id "${id}"`);
  for (const o of r.whatsappOverlaps) failures.push(`${path}: WhatsApp button covers ${o} at 375px`);
  if (pricesHidden) {
    const m = r.priceText.match(MONEY);
    if (m) failures.push(`${path}: price shown while prices are hidden: "${r.priceText.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}"`);
    if (r.links.some((h) => h.split(/[?#]/)[0] === '/rate-guide')) failures.push(`${path}: links to /rate-guide while prices are hidden`);
  }
  if (draftsHidden) {
    const excerpt = (text, m) => text.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ');
    const d = r.priceText.match(DRAFT);
    if (d) failures.push(`${path}: draft phrase "${d[0]}" while draft labels are off: "${excerpt(r.priceText, d)}"`);
    const b = r.visibleText.match(BRACKETED);
    if (b) failures.push(`${path}: bracketed text while draft labels are off: "${excerpt(r.visibleText, b)}"`);
  }
}

// ---------- prices hidden: API responses and the rate guide redirect ----------
const priceScan = { pages: 0, apis: 0 };
if (pricesHidden) {
  priceScan.pages = results.size;
  for (const u of [...apiUrls].sort()) {
    const res = await fetch(base + u).catch(() => null);
    if (!res || !res.ok) continue; // 404 states are covered by the crawl
    const body = await res.text();
    priceScan.apis++;
    const field = body.match(PRICE_FIELDS);
    if (field) failures.push(`API ${u}: price field ${field[1]} while prices are hidden`);
    const m = body.match(MONEY);
    if (m) failures.push(`API ${u}: price text "${body.slice(Math.max(0, m.index - 40), m.index + 40)}" while prices are hidden`);
  }
  await page.load(`${base}/rate-guide`);
  const landed = await page.evaluate('location.pathname');
  if (landed !== '/plan-my-safari') failures.push(`/rate-guide: expected a redirect to /plan-my-safari, landed on ${landed}`);
}
// ---------- draft labels off: public API responses (text values only) ----------
const draftScan = { pages: 0, apis: 0 };
if (draftsHidden) {
  draftScan.pages = results.size;
  for (const u of [...apiUrls].sort()) {
    const res = await fetch(base + u).catch(() => null);
    if (!res || !res.ok) continue;
    let body;
    try {
      body = await res.json();
    } catch {
      continue;
    }
    draftScan.apis++;
    const strings = [];
    JSON.stringify(body, (_k, v) => (typeof v === 'string' && strings.push(v), v));
    for (const s of strings) {
      const m = s.match(DRAFT) ?? s.match(BRACKETED);
      if (m) {
        failures.push(`API ${u}: draft text "${s.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}" while draft labels are off`);
        break;
      }
    }
  }
}
for (const h of hashLinks) {
  const target = results.get(h.path);
  if (target && !target.ids.includes(h.hash)) failures.push(`BROKEN ANCHOR ${h.path}#${h.hash} (linked from ${h.from})`);
}

// ---------- unknown slugs must render the 404 page ----------
const notFoundChecks = [];
for (const path of MUST_404) {
  const r = await inspect(path, 1440);
  notFoundChecks.push({ path, notFound: r.notFound, noindex: r.robots.includes('noindex') });
  if (!r.notFound) failures.push(`${path}: expected the 404 page`);
  if (!r.robots.includes('noindex')) failures.push(`${path}: 404 page missing noindex`);
}

// ---------- screenshots ----------
if (shotDir) {
  mkdirSync(shotDir, { recursive: true });
  for (const path of SCREENSHOT_PATHS) {
    for (const w of WIDTHS) {
      await page.load(base + path, { width: w });
      const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(shotDir, `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '_')}-${w}.png`), Buffer.from(data, 'base64'));
    }
  }
}

await page.close();

// ---------- report ----------
const byPrefix = {};
for (const p of results.keys()) {
  const key = p === '/' ? '/' : `/${p.split('/')[1]}${p.split('/').length > 2 ? '/…' : ''}`;
  byPrefix[key] = (byPrefix[key] ?? 0) + 1;
}
console.log(`Base: ${base}`);
console.log(`Pages crawled: ${results.size} at ${WIDTHS.join('/')}px`);
console.log(`By section: ${JSON.stringify(byPrefix)}`);
console.log(
  pricesHidden
    ? `Price scan (SHOW_PRICES off): ${priceScan.pages} pages and ${priceScan.apis} public API responses scanned; /rate-guide redirect checked`  
    : 'Price scan skipped: SHOW_PRICES is on',
);
console.log(
  draftsHidden
    ? `Draft phrase scan (SHOW_DRAFT_LABELS off): ${draftScan.pages} pages and ${draftScan.apis} public API responses scanned`  
    : 'Draft phrase scan skipped: draft labels are on (development)',
);
const hydrated = [...results.values()].filter((r) => r.hydrated).length;
if (chunkDelay > 0) console.log(`Delayed chunk loads: ${delayedLoads} (${chunkDelay} ms each)`);
console.log(`Hydrated from prerendered HTML: ${hydrated} of ${results.size} pages; hydration warnings: ${hydrationWarnings.length}`);
for (const h of hydrationWarnings) console.log(`  HYDRATION ${h}`);
console.log(`Internal links found: ${linkSources.size} unique paths, ${hashLinks.length} hash links`);
console.log(`404 checks:\n${notFoundChecks.map((c) => `  ${c.path} -> ${c.notFound ? '404 page' : 'NOT 404'}${c.noindex ? ' (noindex)' : ''}`).join('\n')}`);
for (const u of fontRequests.thirdParty) failures.push(`third-party font request: ${u}`);
console.log(`Font requests: ${[...fontRequests.own].join(', ') || 'none'} (own origin); third-party font requests: ${fontRequests.thirdParty.size}`);
if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exitCode = 1;
} else {
  console.log('\nAll checks passed: 0 broken internal links, 0 console errors, 0 hydration warnings, 0 overflow issues, no duplicate titles or descriptions.');
}
