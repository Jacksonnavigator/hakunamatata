// Crawls the running site in headless Chrome (DevTools protocol, no npm dependencies) and checks:
//  - every internal link resolves to a real page (not the 404 page) and #hash targets exist
//  - no console errors, uncaught exceptions or failed requests on valid pages
//  - one <h1>, a <title>, meta description and canonical on every page
//  - no horizontal overflow at 375, 768 and 1440px
//  - unknown slugs render the 404 page
// Usage: node scripts/check-pages.mjs [baseUrl] [--screenshots=dir]
// Requires Chrome or Edge installed (set CHROME_PATH to override) and the dev or preview server running.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:5173').replace(/\/$/, '');
const shotDir = args.find((a) => a.startsWith('--screenshots='))?.split('=')[1];
const WIDTHS = [375, 768, 1440];
const MUST_404 = ['/this-page-does-not-exist', '/safaris/no-such-tour', '/parks/atlantis', '/kilimanjaro/routes/no-such-route'];
const SCREENSHOT_PATHS = ['/', '/safaris', '/safaris/serengeti-6-day-safari', '/parks/serengeti', '/kilimanjaro/routes/lemosho', '/zanzibar'];

const chromePath =
  process.env.CHROME_PATH ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(existsSync);
if (!chromePath) throw new Error('Chrome not found; set CHROME_PATH');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- minimal CDP client ----------
async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'hmt-check-'));
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(chromePath, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { /* not up yet */ }
  }
  if (!target) throw new Error('Could not connect to Chrome');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const close = async () => {
    ws.close();
    proc.kill();
    await sleep(500);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold files */ }
  };
  return { send, on: (fn) => listeners.add(fn), close };
}

const cdp = await launch();
await cdp.send('Page.enable');
await cdp.send('Runtime.enable');
await cdp.send('Log.enable');
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });

let problems = [];
let inflight = new Set();
let lastNetwork = Date.now();
cdp.on(({ method, params }) => {
  if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || params.type === 'assert')) {
    problems.push(`console.${params.type}: ${params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`);
  } else if (method === 'Runtime.consoleAPICalled' && params.type === 'warning') {
    problems.push(`console.warn: ${params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`);
  } else if (method === 'Runtime.exceptionThrown') {
    problems.push(`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`.slice(0, 300));
  } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
    problems.push(`log: ${params.entry.text} ${params.entry.url ?? ''}`.slice(0, 300));
  } else if (method === 'Network.requestWillBeSent') {
    inflight.add(params.requestId); lastNetwork = Date.now();
  } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
    inflight.delete(params.requestId); lastNetwork = Date.now();
    if (method === 'Network.loadingFailed' && !params.canceled) problems.push(`request failed: ${params.errorText}`);
  } else if (method === 'Network.responseReceived' && params.response.status >= 400) {
    problems.push(`HTTP ${params.response.status}: ${params.response.url}`);
  }
});

const evaluate = async (expression) =>
  (await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;

async function load(path, width) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: width < 768 ? 812 : 900, deviceScaleFactor: 1, mobile: width < 768 });
  problems = [];
  inflight = new Set();
  await cdp.send('Page.navigate', { url: base + path });
  const start = Date.now();
  // Ready when the network has been idle for 600ms and nothing is still showing a skeleton.
  while (Date.now() - start < 20000) {
    await sleep(150);
    if (inflight.size > 0 || Date.now() - lastNetwork < 600) continue;
    const ready = await evaluate(`document.readyState === 'complete' && !document.querySelector('[aria-busy="true"]') && !!document.querySelector('main h1')`);
    if (ready) break;
  }
  await sleep(150);
  return evaluate(`(() => {
    const doc = document.documentElement;
    return {
      notFound: !!document.querySelector('[data-page="not-found"]'),
      h1: document.querySelectorAll('h1').length,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? '',
      overflow: doc.scrollWidth - doc.clientWidth,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
    };
  })()`);
}

// ---------- crawl ----------
const results = new Map();
const queue = ['/'];
const seen = new Set(queue);
const hashLinks = [];
const linkSources = new Map();

while (queue.length) {
  const path = queue.shift();
  const page = await load(path, 1440);
  const consoleProblems = [...problems];
  const overflow = { 1440: page.overflow };
  for (const w of [375, 768]) overflow[w] = (await load(path, w)).overflow;
  results.set(path, { ...page, problems: consoleProblems, overflow });

  for (const href of page.links) {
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
for (const [path, r] of results) {
  if (r.notFound) failures.push(`BROKEN LINK ${path} (linked from ${linkSources.get(path)})`);
  for (const p of r.problems) failures.push(`${path}: ${p}`);
  if (r.h1 !== 1) failures.push(`${path}: expected 1 <h1>, found ${r.h1}`);
  if (!r.title) failures.push(`${path}: missing <title>`);
  if (r.description.length < 20) failures.push(`${path}: missing/short meta description`);
  if (!r.canonical) failures.push(`${path}: missing canonical`);
  for (const w of WIDTHS) if (r.overflow[w] > 0) failures.push(`${path}: horizontal overflow ${r.overflow[w]}px at ${w}px`);
}
for (const h of hashLinks) {
  const target = results.get(h.path);
  if (target && !target.ids.includes(h.hash)) failures.push(`BROKEN ANCHOR ${h.path}#${h.hash} (linked from ${h.from})`);
}

// ---------- unknown slugs must render the 404 page ----------
const notFoundChecks = [];
for (const path of MUST_404) {
  const r = await load(path, 1440);
  const robots = await evaluate(`document.querySelector('meta[name="robots"]')?.content ?? ''`);
  notFoundChecks.push({ path, notFound: r.notFound, noindex: robots.includes('noindex'), h1: r.h1 });
  if (!r.notFound) failures.push(`${path}: expected the 404 page`);
  if (!robots.includes('noindex')) failures.push(`${path}: 404 page missing noindex`);
}

// ---------- screenshots ----------
if (shotDir) {
  mkdirSync(shotDir, { recursive: true });
  for (const path of SCREENSHOT_PATHS) {
    for (const w of WIDTHS) {
      await load(path, w);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync(join(shotDir, `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '_')}-${w}.png`), Buffer.from(data, 'base64'));
    }
  }
}

await cdp.close();

// ---------- report ----------
const byPrefix = {};
for (const p of results.keys()) {
  const key = p === '/' ? '/' : `/${p.split('/')[1]}${p.split('/').length > 2 ? '/…' : ''}`;
  byPrefix[key] = (byPrefix[key] ?? 0) + 1;
}
console.log(`Base: ${base}`);
console.log(`Pages crawled: ${results.size} at ${WIDTHS.join('/')}px`);
console.log(`By section: ${JSON.stringify(byPrefix)}`);
console.log(`Internal links found: ${linkSources.size} unique paths, ${hashLinks.length} hash links`);
console.log(`404 checks: ${notFoundChecks.map((c) => `${c.path} -> ${c.notFound ? '404 page' : 'NOT 404'}${c.noindex ? ' (noindex)' : ''}`).join('; ')}`);
if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exitCode = 1;
} else {
  console.log('\nAll checks passed: 0 broken internal links, 0 console errors, 0 overflow issues.');
}
