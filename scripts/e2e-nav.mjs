// Navigation crawl: proves every page in the main navigation is linked from Home in one click.
// Loads Home at 1440 and 375px, reads the nav list from the rendered header (dropdown lists
// included), then checks that each nav destination has a visible link on Home outside the header
// (the Explore grid), and that each destination renders a real page (not the 404 page).
//
// Usage: node scripts/e2e-nav.mjs [baseUrl]   (no baseUrl: starts its own API and client)
import { launchPage } from './lib/cdp.mjs';
import { startStack } from './lib/e2e-stack.mjs';

const explicitBase = process.argv[2];
const stack = explicitBase ? null : await startStack('nav');
const base = explicitBase ?? stack.base;
const page = await launchPage();
const failures = [];
const norm = (href) => {
  const u = new URL(href, base);
  return u.pathname + u.search;
};

try {
  const navList = new Map();
  for (const width of [1440, 375]) {
    await page.load(`${base}/`, { width });
    const r = await page.evaluate(`(() => {
      const visible = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return el.offsetParent !== null && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
      const nav = [...document.querySelectorAll('nav[aria-label="Main"] a')].map((a) => ({ href: a.getAttribute('href'), label: a.textContent.trim() }));
      const cta = [...document.querySelectorAll('header a')].filter((a) => /plan my trip/i.test(a.textContent)).map((a) => ({ href: a.getAttribute('href'), label: a.textContent.trim() }));
      const onHome = [...document.querySelectorAll('main a[href], footer a[href]')].filter(visible).map((a) => a.getAttribute('href'));
      return { nav, cta, onHome };
    })()`);
    if (width === 1440) {
      for (const l of [...r.nav, ...r.cta]) navList.set(norm(l.href), l.label);
      if (r.nav.length === 0) failures.push('no links found in the Main navigation');
    }
    const linked = new Set(r.onHome.map(norm));
    for (const [path, label] of navList) {
      if (path === '/') continue; // Home itself
      if (!linked.has(path)) failures.push(`${width}px: "${label}" (${path}) is not linked from a visible link on Home`);
    }
    console.log(`[nav] ${width}px: ${navList.size} nav destinations, ${linked.size} distinct visible links on Home`);
  }

  for (const [path, label] of navList) {
    await page.load(base + path, { width: 1440 });
    const r = await page.evaluate(`({ notFound: !!document.querySelector('[data-page="not-found"]'), h1: document.querySelector('main h1')?.textContent.trim() ?? '' })`);
    const ok = !r.notFound && r.h1 !== '';
    if (!ok) failures.push(`${label} (${path}) does not render a page (h1="${r.h1}", notFound=${r.notFound})`);
    console.log(`${ok ? 'PASS' : 'FAIL'} ${label} -> ${path}: "${r.h1}"`);
  }
  if (page.problems.length) failures.push(...page.problems.map((p) => `console: ${p}`));
} finally {
  await page.close();
  stack?.stop();
}

if (failures.length) {
  console.log(`\nE2E NAV: ${failures.length} FAILURE(S)`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
console.log('\nE2E NAV: ALL PASSED (every nav page is one click from Home)');
