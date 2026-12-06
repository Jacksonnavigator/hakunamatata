// End-to-end check of the Phase 4 admin through the real UI in headless Chrome (no npm dependencies):
//  1. /admin redirects to the login screen; sign in
//  2. Create a published tour and see it on the public site
//  3. Edit its price and summary: with SHOW_PRICES on the public site shows the new price; with prices
//     hidden (the default) the admin keeps the price and the public page shows the new summary but no price
//  4. Unpublish it and see it disappear from the public site
//  5. Try to delete a tour that has a booking: the UI blocks it and offers "Unpublish instead";
//     the API also refuses (409)
//  6. Change an enquiry's status and see the dashboard counts move
//  7. Delete the e2e tour through the confirmation dialog; sign out; /admin requires login again
// Usage: node scripts/e2e-admin.mjs [baseUrl] [--booked=<tour slug with a booking>]
// Without baseUrl it starts its own API + client (lib/e2e-stack.mjs), so a dev-server restart cannot interfere.
// Credentials: ADMIN_EMAIL / ADMIN_PASSWORD env vars, else server/.env. The password is never printed.
import { readFileSync } from 'node:fs';
import { launchPage, sleep } from './lib/cdp.mjs';
import { startStack } from './lib/e2e-stack.mjs';

const args = process.argv.slice(2);
const explicitBase = args.find((a) => !a.startsWith('--'));
const stack = explicitBase ? null : await startStack('admin');
const base = (explicitBase ?? stack.base).replace(/\/$/, '');
const bookedSlug = args.find((a) => a.startsWith('--booked='))?.split('=')[1] ?? 'serengeti-6-day-safari';

function credentials() {
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    const env = readFileSync(new URL('../server/.env', import.meta.url), 'utf8');
    const get = (k) => env.match(new RegExp(`^${k}=(?:"([^"]*)"|(.*))$`, 'm'))?.slice(1).find((v) => v !== undefined)?.trim();
    email ??= get('ADMIN_EMAIL');
    password ??= get('ADMIN_PASSWORD');
  }
  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');
  return { email, password };
}

const { email, password } = credentials();
const showPrices = (await fetch(`${base}/api/site`).then((r) => r.json())).data.showPrices === true;
const run = Date.now().toString(36);

// The stack runs on a fresh database, so create what steps 5 and 6 need through the public API:
// a booking on the tour that must not be deletable, and an enquiry whose status is changed.
async function postJson(path, body) {
  const res = await fetch(`${base}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (res.status !== 201) throw new Error(`fixture ${path}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
}
await postJson('/api/bookings', {
  tourSlug: 'serengeti-6-day-safari', startDate: '2027-09-10', adults: 2, children: 0,
  name: 'E2E Admin Booking', email: `e2e-admin-book-${run}@example.test`, phone: '', country: 'Kenya', message: '', website: '',
});
await postJson('/api/enquiries/plan-safari', {
  arrivalDate: '2027-08-01', departureDate: '2027-08-06', adults: 2, children: 0, interests: ['SAFARI'], budget: '2000_4000',
  accommodation: 'MIDRANGE', name: 'E2E Admin Enquiry', email: `e2e-admin-plan-${run}@example.test`, phone: '', country: 'Kenya',
  message: 'Fixture for the admin e2e suite.', website: '',
});
const slug = `e2e-admin-tour-${run}`;
const title = `E2E Admin Tour ${run}`;
const page = await launchPage();
const failures = [];
const consoleProblems = [];

const HELPERS = `
window.__set = (sel, value) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error('missing ' + sel);
  if (el.type === 'checkbox') { if (el.checked !== value) el.click(); return true; }
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
};
window.__button = (text, root = document) => {
  const b = [...root.querySelectorAll('button')].find((x) => x.textContent.trim() === text && !x.disabled && x.offsetParent !== null);
  if (!b) throw new Error('no button ' + text);
  b.click();
  return true;
};
window.__row = (slug) => document.querySelector('tr[data-row="' + slug + '"]');
true`;

async function waitFor(expr, label, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await page.evaluate(expr)) return;
    } catch {
      // page navigating
    }
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${label}`);
}

/** Load a page; console errors are collected, expected 401/404 responses are filtered by the caller. */
async function open(path, expectedHttp = []) {
  await page.load(`${base}${path}`);
  await page.evaluate(HELPERS);
  collect(expectedHttp);
}
function collect(expectedHttp = []) {
  // Chrome reports the same response twice: as "HTTP 404: url" and as a "status of 404" log line.
  const expected = expectedHttp.flatMap((e) => [e, e.replace(/^HTTP (\d+).*/, 'status of $1')]);
  for (const p of page.problems) if (!expected.some((e) => p.includes(e))) consoleProblems.push(p);
  page.problems = [];
}
const pathname = () => page.evaluate('location.pathname');
const bodyText = () => page.evaluate('document.querySelector("main").innerText');
// SPA navigation keeps the session and React Query cache, like a real admin clicking around.
async function spaNavigate(path) {
  await page.evaluate(`history.pushState({}, '', ${JSON.stringify(path)}); dispatchEvent(new PopStateEvent('popstate')); true`);
  await page.waitReady();
  await page.evaluate(HELPERS);
}

async function step(name, fn) {
  try {
    const detail = await fn();
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failures.push(name);
    console.log(`FAIL ${name} — ${err.message}`);
  }
}
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

async function publicTour() {
  await open(`/safaris/${slug}`, ['HTTP 404']);
  return { h1: await page.evaluate('document.querySelector("main h1")?.textContent.trim()'), text: await bodyText() };
}

await step('1. /admin without a session redirects to login, then sign in', async () => {
  await open('/admin', ['HTTP 401']);
  await waitFor(`location.pathname === '/admin/login'`, 'login redirect');
  const robots = await page.evaluate(`document.querySelector('meta[name="robots"]')?.content`);
  assert(robots?.includes('noindex'), `login page robots meta is ${robots}`);
  await page.evaluate(`__set('#email', ${JSON.stringify(email)}); __set('#password', ${JSON.stringify(password)}); __button('Sign in')`);
  await waitFor(`location.pathname === '/admin' && !!document.querySelector('[data-testid="status-counts"]')`, 'dashboard');
  collect(['HTTP 401']);
  return `redirected to /admin/login, signed in as ${email.replace(/(.).*@/, '$1…@')}, dashboard shown, robots="${robots}"`;
});

await step('2. Create a tour and see it on the public site', async () => {
  await spaNavigate('/admin/tours/new');
  await waitFor(`!!document.querySelector('#f-title')`, 'tour form');
  await page.evaluate(`
    __set('#f-title', ${JSON.stringify(title)}); __set('#f-slug', ${JSON.stringify(slug)});
    __set('#f-category', 'SAFARI'); __set('#f-style', 'MIDRANGE'); __set('#f-durationDays', '4');
    __set('#f-fromPriceUsd', '1234'); __set('#f-sortOrder', '999');
    __set('#f-summary', 'A short end-to-end test tour created through the admin.');
    __set('#f-description', 'Created by scripts/e2e-admin.mjs to prove admin edits reach the public site.');
    __set('#f-heroImage', '/images/tours/serengeti-6-day-safari.svg');
    __set('#f-highlights', 'Game drives\\nSunset views');
    __set('#f-published', true);
    true`);
  await page.evaluate(`document.querySelector('input[type=checkbox][value="serengeti"]')?.click(); __button('Save tour')`);
  await waitFor(`location.pathname === '/admin/tours' && !!__row(${JSON.stringify(slug)})`, 'tour in admin list', 15000);
  const notice = await page.evaluate(`document.querySelector('[role=status]')?.textContent`);
  const pub = await publicTour();
  assert(pub.h1 === title, `public h1 is "${pub.h1}"`);
  if (showPrices) assert(pub.text.includes('1,234'), 'price 1,234 not shown');
  else assert(!pub.text.includes('1,234') && !/\$\s?\d|USD/.test(pub.text), 'price shown on the public page while prices are hidden');
  await open('/safaris');
  const listed = (await bodyText()).includes(title);
  assert(listed, 'not listed on /safaris');
  return `admin notice "${notice}"; /safaris/${slug} h1="${pub.h1}", ${showPrices ? 'shows US$1,234' : 'no price shown (prices hidden)'}; listed on /safaris`;
});

let tourId;
await step('3. Edit the price and see the change on the public site', async () => {
  await open('/admin/tours');
  await waitFor(`!!__row(${JSON.stringify(slug)})`, 'row');
  tourId = await page.evaluate(`__row(${JSON.stringify(slug)}).querySelector('a[href^="/admin/tours/"]').getAttribute('href').split('/').pop()`);
  await page.evaluate(`__row(${JSON.stringify(slug)}).querySelector('a[href^="/admin/tours/"]').click(); true`);
  await waitFor(`document.querySelector('#f-fromPriceUsd')?.value === '1234'`, 'edit form loaded');
  await page.evaluate(`__set('#f-fromPriceUsd', '2345'); __set('#f-summary', 'Edited end-to-end summary for the admin test.'); __button('Save tour')`);
  await waitFor(`location.pathname === '/admin/tours' && __row(${JSON.stringify(slug)})?.textContent.includes('2,345')`, 'updated row', 15000);
  const pub = await publicTour();
  assert(pub.text.includes('Edited end-to-end summary'), 'public page does not show the edited summary');
  if (showPrices) {
    assert(pub.text.includes('2,345') && !pub.text.includes('1,234'), 'public page does not show the new price');
    return `admin list shows US$2,345; public page shows US$2,345 (old 1,234 gone)`;
  }
  assert(!pub.text.includes('2,345') && !pub.text.includes('1,234'), 'price shown on the public page while prices are hidden');
  return `admin list shows US$2,345; public page shows the edited summary and no price (prices hidden)`;
});

await step('4. Unpublish it and see it disappear from the public site', async () => {
  await open('/admin/tours');
  await waitFor(`!!__row(${JSON.stringify(slug)})`, 'row');
  await page.evaluate(`__button('Unpublish', __row(${JSON.stringify(slug)}))`);
  await waitFor(`__row(${JSON.stringify(slug)})?.textContent.includes('Unpublished')`, 'unpublished badge');
  await open('/safaris');
  assert(!(await bodyText()).includes(title), 'still listed on /safaris');
  const pub = await publicTour();
  const notFound = await page.evaluate(`!!document.querySelector('[data-page="not-found"]')`);
  assert(notFound, `detail page still renders (h1 "${pub.h1}")`);
  const api = await page.evaluate(`fetch('/api/tours/${slug}').then((r) => r.status)`);
  collect(['HTTP 404']);
  return `badge "Unpublished"; gone from /safaris; /safaris/${slug} shows the 404 page; GET /api/tours/${slug} → ${api}`;
});

await step(`5. Deleting a tour with bookings (${bookedSlug}) is blocked`, async () => {
  await open('/admin/tours');
  await waitFor(`!!__row(${JSON.stringify(bookedSlug)})`, 'booked row');
  const bookings = await page.evaluate(`__row(${JSON.stringify(bookedSlug)}).children[4].textContent`);
  assert(Number(bookings) > 0, `bookings column is ${bookings}`);
  await page.evaluate(`__row(${JSON.stringify(bookedSlug)}).querySelector('button[aria-label^="Delete"]').click(); true`);
  await waitFor(`!!document.querySelector('dialog[open]')`, 'dialog');
  const dialog = await page.evaluate(`(() => { const d = document.querySelector('dialog[open]'); return { title: d.querySelector('h2').textContent, text: d.innerText, buttons: [...d.querySelectorAll('button')].map((b) => b.textContent.trim()) }; })()`);
  assert(dialog.title === 'This tour cannot be deleted', `dialog title "${dialog.title}"`);
  assert(!dialog.buttons.includes('Delete'), 'a Delete button is offered');
  assert(dialog.buttons.includes('Unpublish instead'), 'no "Unpublish instead" button');
  await page.evaluate(`__button('Close', document.querySelector('dialog[open]'))`);
  const api = await page.evaluate(`(async () => { const id = __row(${JSON.stringify(bookedSlug)}).querySelector('a').getAttribute('href').split('/').pop(); const r = await fetch('/api/admin/tours/' + id, { method: 'DELETE' }); return r.status + ' ' + (await r.json()).error; })()`);
  collect(['HTTP 409']);
  assert(api.startsWith('409'), `API delete returned ${api}`);
  await open(`/safaris/${bookedSlug}`);
  const stillThere = await page.evaluate(`!document.querySelector('[data-page="not-found"]')`);
  assert(stillThere, 'booked tour disappeared');
  return `dialog "${dialog.title}" with buttons [${dialog.buttons.join(', ')}]; text: "${dialog.text.split('\n').find((l) => l.includes('booking'))}"; direct API DELETE → ${api}`;
});

await step('6. Status change persists and shows in the dashboard counts', async () => {
  const counts = () => page.evaluate(`Object.fromEntries([...document.querySelectorAll('[data-status]')].map((li) => [li.dataset.status, Number(li.querySelector('[data-count]').textContent)]))`);
  await open('/admin');
  await waitFor(`!!document.querySelector('[data-testid="status-counts"]')`, 'dashboard');
  const before = await counts();
  await open('/admin/inbox/enquiries');
  await waitFor(`!!document.querySelector('tbody a[href^="/admin/inbox/enquiries/"]')`, 'an enquiry');
  const href = await page.evaluate(`document.querySelector('tbody a[href^="/admin/inbox/enquiries/"]').getAttribute('href')`);
  await open(href);
  await waitFor(`!!document.querySelector('#lead-status')?.value`, 'lead form');
  const from = await page.evaluate(`document.querySelector('#lead-status').value`);
  const to = from === 'QUOTED' ? 'CONTACTED' : 'QUOTED';
  await page.evaluate(`__set('#lead-status', '${to}'); __set('#lead-notes', 'Updated by e2e-admin ${run}'); __button('Save')`);
  await waitFor(`document.querySelector('[role=status]')?.textContent === 'Saved.'`, 'saved notice');
  await open(href);
  await waitFor(`document.querySelector('#lead-status')?.value === '${to}'`, 'persisted status after reload');
  const notes = await page.evaluate(`document.querySelector('#lead-notes').value`);
  assert(notes.includes(run), 'notes not persisted');
  await open('/admin');
  await waitFor(`!!document.querySelector('[data-testid="status-counts"]')`, 'dashboard');
  const after = await counts();
  assert(after[from] === before[from] - 1 && after[to] === before[to] + 1, `counts ${JSON.stringify(before)} → ${JSON.stringify(after)}`);
  return `enquiry ${href.split('/').pop()} ${from} → ${to} (persisted after reload, notes saved); dashboard ${from} ${before[from]}→${after[from]}, ${to} ${before[to]}→${after[to]}`;
});

await step('7. Delete the e2e tour via the confirmation dialog, then sign out', async () => {
  await open('/admin/tours');
  await waitFor(`!!__row(${JSON.stringify(slug)})`, 'row');
  await page.evaluate(`__row(${JSON.stringify(slug)}).querySelector('button[aria-label^="Delete"]').click(); true`);
  await waitFor(`!!document.querySelector('dialog[open]')`, 'dialog');
  const dialogTitle = await page.evaluate(`document.querySelector('dialog[open] h2').textContent`);
  await page.evaluate(`__button('Delete', document.querySelector('dialog[open]'))`);
  await waitFor(`!__row(${JSON.stringify(slug)})`, 'row removed');
  const gone = await page.evaluate(`fetch('/api/admin/tours/${tourId}').then((r) => r.status)`);
  collect(['HTTP 404']);
  await page.evaluate(`__button('Sign out')`);
  await waitFor(`location.pathname === '/admin/login'`, 'login after sign out');
  const me = await page.evaluate(`fetch('/api/admin/auth/me').then((r) => r.status)`);
  await open('/admin/tours', ['HTTP 401']);
  await waitFor(`location.pathname === '/admin/login'`, 'guard after sign out');
  collect(['HTTP 401']);
  return `dialog "${dialogTitle}" → deleted (GET → ${gone}); signed out; /api/admin/auth/me → ${me}; /admin/tours redirects to login`;
});

collect();
await page.close();
stack?.stop();
console.log(`\nUnexpected console errors / failed requests: ${consoleProblems.length}`);
for (const p of consoleProblems) console.log(`  ${p}`);
console.log(failures.length || consoleProblems.length ? `\nE2E ADMIN: FAILED (${failures.length} step(s))` : '\nE2E ADMIN: ALL PASSED');
process.exit(failures.length || consoleProblems.length ? 1 : 0);
