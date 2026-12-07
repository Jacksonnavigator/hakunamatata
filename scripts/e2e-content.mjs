// End-to-end check of the Phase 5 features through the real UI in headless Chrome (no npm dependencies):
//  1. Contact form: submit, see the confirmation, owner + acknowledgement emails triggered
//  2. Newsletter: subscribe with the consent box (and see that it is required)
//  3. Unsubscribe: a wrong token fails; the token from the confirmation email works
//  4. Search "serengeti" from the header search entry on a 375px (mobile) viewport
//  5. Open a blog post from the blog list: reading time, share links, related posts
//  6. WhatsApp button: prefilled link, accessible label, hidden while a form is on screen (mobile),
//     absent on admin pages, hidden when printing
//  7. FAQ accordion works from the keyboard; Reviews page shows the sample label and no Review JSON-LD
// Usage: node scripts/e2e-content.mjs   (starts its own API + client, see lib/e2e-stack.mjs; the API log is the mail log)
//    or: node scripts/e2e-content.mjs <baseUrl> --mail-log=<dev server log file>   (a running dev server that uses
//        MAIL_TRANSPORT=log, so emails and unsubscribe links appear in the log)
import { readFileSync } from 'node:fs';
import { launchPage, sleep } from './lib/cdp.mjs';
import { startStack } from './lib/e2e-stack.mjs';

const args = process.argv.slice(2);
const explicitBase = args.find((a) => !a.startsWith('--'));
const stack = explicitBase ? null : await startStack('content');
const base = (explicitBase ?? stack.base).replace(/\/$/, '');
const mailLog = args.find((a) => a.startsWith('--mail-log='))?.split('=').slice(1).join('=') ?? stack?.apiLog;
if (!mailLog) throw new Error('Pass --mail-log=<path to the dev server log> when testing a running server');

const run = Date.now().toString(36);
const emails = { contact: `e2e-contact-${run}@example.test`, news: `e2e-news-${run}@example.test` };
const page = await launchPage();
const failures = [];
const consoleProblems = [];

/** The dev log may be UTF-16 (PowerShell redirection) or UTF-8. */
function readLog() {
  const buf = readFileSync(mailLog);
  return buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}
/** Mail blocks from the log mailer addressed to `to`. */
function mailsTo(to) {
  return readLog()
    .split('[mail] ---------------------------------------------')
    .filter((b) => b.includes(`[mail] To: ${to}`))
    .map((b) => ({ subject: /\[mail\] Subject: (.*)/.exec(b)?.[1]?.trim(), text: b }));
}

const HELPERS = `
window.__set = (sel, value) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error('missing ' + sel);
  if (el.type === 'checkbox') { if (el.checked !== value) el.click(); return true; }
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
};
window.__text = (sel) => document.querySelector(sel)?.textContent.trim() ?? null;
true`;

async function waitFor(expr, label, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await page.evaluate(expr)) return;
    } catch {
      // navigating
    }
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${label}`);
}
async function open(path, { width = 1440, expected = [] } = {}) {
  await page.load(`${base}${path}`, { width });
  await page.evaluate(HELPERS);
  collect(expected);
}
function collect(expected = []) {
  const exp = expected.flatMap((e) => [e, e.replace(/^HTTP (\d+).*/, 'status of $1')]);
  for (const p of page.problems) if (!exp.some((e) => p.includes(e))) consoleProblems.push(p);
  page.problems = [];
}
async function key(k, code, keyCode) {
  for (const type of ['keyDown', 'keyUp']) {
    await page.send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, ...(type === 'keyDown' ? { text: k === 'Enter' ? '\r' : k } : {}) });
  }
}
async function step(name, fn) {
  try {
    console.log(`PASS ${name} — ${await fn()}`);
  } catch (err) {
    failures.push(name);
    console.log(`FAIL ${name} — ${err.message}`);
  }
}
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

await step('1. Contact form submits and triggers emails', async () => {
  await open('/contact');
  await waitFor(`!!document.querySelector('#message')`, 'contact form');
  // Client-side validation first: empty submit shows field errors and sends nothing.
  await page.evaluate(`[...document.querySelectorAll('main form button[type=submit]')][0].click(); true`);
  await waitFor(`document.querySelectorAll('main [aria-invalid="true"]').length >= 3`, 'validation errors');
  const invalid = await page.evaluate(`document.querySelectorAll('main [aria-invalid="true"]').length`);
  await page.evaluate(`
    __set('#name', 'E2E Contact'); __set('#email', '${emails.contact}'); __set('#subject', 'E2E question');
    __set('#message', 'Hello from the Phase 5 end-to-end test. Can we add Zanzibar after a safari?');
    document.querySelector('main form button[type=submit]').click(); true`);
  await waitFor(`!!document.querySelector('[data-contact-sent]')`, 'sent confirmation');
  const msg = await page.evaluate(`__text('[data-contact-sent] p')`);
  await sleep(500);
  const mails = mailsTo(emails.contact);
  assert(mails.some((m) => m.subject === 'We have received your message'), 'no acknowledgement email in the log');
  const owner = readLog().includes('Subject: New contact message: E2E question');
  const placeholders = await page.evaluate(`[...document.querySelectorAll('[data-placeholder]')].map((e) => e.textContent.trim())`);
  return `empty submit flagged ${invalid} fields; then "${msg}"; acknowledgement email to ${emails.contact} ✓; owner email ${owner ? '✓' : 'skipped (OWNER_EMAIL unset)'}; contact placeholders shown: ${placeholders.join(' | ')}`;
});

let token;
await step('2. Newsletter subscribe (consent required)', async () => {
  await open('/blog');
  await waitFor(`!!document.querySelector('main [data-newsletter] input[type=email]')`, 'newsletter form');
  const f = `main [data-newsletter]`;
  await page.evaluate(`__set('${f} input[type=email]', '${emails.news}'); document.querySelector('${f} button[type=submit]').click(); true`);
  await waitFor(`!!document.querySelector('${f} [id$="-error"]')`, 'consent error');
  const consentError = await page.evaluate(`[...document.querySelectorAll('${f} [id$="-error"]')].map((e) => e.textContent).join(' ')`);
  assert(/tick the box/.test(consentError), `unexpected error "${consentError}"`);
  assert(mailsTo(emails.news).length === 0, 'email sent without consent');
  await page.evaluate(`__set('${f} input[type=checkbox]', true); document.querySelector('${f} button[type=submit]').click(); true`);
  await waitFor(`!!document.querySelector('main [data-newsletter-done]')`, 'subscribed message');
  const done = await page.evaluate(`__text('main [data-newsletter-done]')`);
  await sleep(500);
  const mail = mailsTo(emails.news).find((m) => m.subject === 'You are subscribed to Hakuna Matata Tanzania news');
  assert(mail, 'no confirmation email');
  token = /token=([A-Za-z0-9_-]{43})/.exec(mail.text)?.[1];
  assert(token, 'no unsubscribe link in the email');
  // Duplicate signup through the footer form: same success message, no second email.
  await open('/about');
  await page.evaluate(`__set('footer [data-newsletter] input[type=email]', '${emails.news}'); __set('footer [data-newsletter] input[type=checkbox]', true); document.querySelector('footer [data-newsletter] button[type=submit]').click(); true`);
  await waitFor(`!!document.querySelector('footer [data-newsletter-done]')`, 'footer subscribed message');
  await sleep(500);
  const count = mailsTo(emails.news).length;
  assert(count === 1, `expected 1 confirmation email after a duplicate signup, found ${count}`);
  return `without consent: "${consentError}"; with consent: "${done}"; confirmation email has unsubscribe link (token ${token.slice(0, 6)}…); duplicate signup via footer: same message, still 1 email`;
});

await step('3. Unsubscribe: wrong token fails, right token works', async () => {
  const wrong = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
  await open(`/newsletter/unsubscribe?token=${wrong}`, { expected: ['HTTP 404'] });
  await page.evaluate(`[...document.querySelectorAll('main button')].find((b) => b.textContent.trim() === 'Unsubscribe').click(); true`);
  await waitFor(`!!document.querySelector('main [role=alert]')`, 'error');
  const err = await page.evaluate(`__text('main [role=alert]')`);
  collect(['HTTP 404']);
  await open('/newsletter/unsubscribe?token=garbage');
  const malformed = await page.evaluate(`__text('main [role=alert]')`);
  await open(`/newsletter/unsubscribe?token=${token}`);
  await page.evaluate(`[...document.querySelectorAll('main button')].find((b) => b.textContent.trim() === 'Unsubscribe').click(); true`);
  await waitFor(`!!document.querySelector('[data-unsubscribed]')`, 'unsubscribed');
  const ok = await page.evaluate(`__text('[data-unsubscribed]')`);
  const robots = await page.evaluate(`document.querySelector('meta[name="robots"]')?.content`);
  return `wrong token → "${err}"; malformed link → "${malformed.slice(0, 45)}…"; right token → "${ok}"; page robots="${robots}"`;
});

await step('4. Search "serengeti" from the mobile header', async () => {
  await open('/', { width: 375 });
  await page.evaluate(`document.querySelector('header a[aria-label="Search"]').click(); true`);
  await waitFor(`location.pathname === '/search' && !!document.querySelector('#site-search')`, 'search page');
  await page.evaluate(`__set('#site-search', 'serengeti'); document.querySelector('form[role=search] button[type=submit]').click(); true`);
  await waitFor(`!!document.querySelector('[data-search-result]')`, 'results');
  const res = await page.evaluate(`({ count: document.querySelector('[data-result-count]')?.dataset.resultCount, url: location.pathname + location.search, items: [...document.querySelectorAll('[data-search-result]')].map((a) => a.textContent.trim() + ' → ' + a.getAttribute('href')) })`);
  assert(res.items.some((i) => i.includes('/safaris/serengeti-6-day-safari')), 'tour missing');
  assert(res.items.some((i) => i.includes('/parks/serengeti')), 'park missing');
  const overflow = await page.evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  // Edge cases through the UI
  await page.evaluate(`__set('#site-search', 's'); document.querySelector('form[role=search] button[type=submit]').click(); true`);
  await waitFor(`document.querySelector('main [aria-live]')?.textContent.includes('at least 2')`, 'too short message');
  return `${res.url}: ${res.count} results [${res.items.join('; ')}]; 375px overflow ${overflow}px; "s" → "Please enter at least 2 characters."`;
});

await step('5. Open a blog post', async () => {
  await open('/blog');
  await waitFor(`!!document.querySelector('main article a[href^="/blog/"]')`, 'blog cards');
  const cards = await page.evaluate(`document.querySelectorAll('main article a[href^="/blog/"]').length`);
  await page.evaluate(`document.querySelector('main article a[href^="/blog/"]').click(); true`);
  await waitFor(`!!document.querySelector('[data-post] h1') && !!document.querySelector('[data-reading-time]')`, 'post page');
  await page.waitReady();
  const info = await page.evaluate(`({
    path: location.pathname, h1: __text('[data-post] h1'), reading: __text('[data-reading-time]'),
    share: [...document.querySelectorAll('[aria-labelledby="share-heading"] a')].map((a) => a.textContent.replace(' (opens in a new tab)', '')),
    shareHosts: [...document.querySelectorAll('[aria-labelledby="share-heading"] a')].map((a) => a.href.split('/')[2] || 'mailto'),
    related: document.querySelectorAll('[aria-labelledby="related-heading"] article').length,
    scripts: [...document.scripts].filter((s) => s.src && !s.src.startsWith(location.origin)).length,
    title: document.title,
  })`);
  assert(info.share.length === 5, 'share links missing');
  assert(info.scripts === 0, 'third-party scripts loaded');
  return `${cards} posts listed; opened ${info.path}: "${info.h1}", ${info.reading}; share: ${info.share.join(', ')} (${[...new Set(info.shareHosts)].join(', ')}); related: ${info.related}; third-party scripts: ${info.scripts}`;
});

await step('6. WhatsApp button', async () => {
  // A long page: /about is short once the unpopulated team section is hidden, and the button
  // correctly hides while the footer signup form is on screen.
  await open('/safaris/serengeti-6-day-safari', { width: 375 });
  await waitFor(`!!document.querySelector('[data-whatsapp]')`, 'button', 5000).catch(() => {
    throw new Error('button not rendered: is WHATSAPP_NUMBER set for the dev server?');
  });
  await waitFor(`(() => { const s = getComputedStyle(document.querySelector('[data-whatsapp]')); return s.visibility !== 'hidden' && s.opacity === '1'; })()`, 'button fade-in', 3000).catch(() => {});
  const btn = await page.evaluate(`(() => { const a = document.querySelector('[data-whatsapp]'); const s = getComputedStyle(a); return { href: a.href, label: a.getAttribute('aria-label'), visible: s.visibility !== 'hidden' && s.opacity !== '0' }; })()`);
  assert(btn.visible, 'not visible at the top of a tour page');
  assert(btn.href.startsWith('https://wa.me/') && btn.href.includes('?text='), 'not a prefilled wa.me link');
  await open('/contact', { width: 375 });
  await waitFor(`!!document.querySelector('main form')`, 'form');
  await page.evaluate(`document.querySelector('main form').scrollIntoView(); true`);
  await sleep(400);
  const onForm = await page.evaluate(`getComputedStyle(document.querySelector('[data-whatsapp]')).visibility`);
  assert(onForm === 'hidden', `visible over the contact form (${onForm})`);
  await page.send('Emulation.setEmulatedMedia', { media: 'print' });
  const print = await page.evaluate(`getComputedStyle(document.querySelector('[data-whatsapp]')).display`);
  await page.send('Emulation.setEmulatedMedia', { media: '' });
  assert(print === 'none', `shown in print (${print})`);
  await open('/admin/login');
  const onAdmin = await page.evaluate(`!!document.querySelector('[data-whatsapp]')`);
  assert(!onAdmin, 'shown on admin');
  return `label "${btn.label}"; ${decodeURIComponent(btn.href)}; hidden while the contact form is on screen (375px); print display=${print}; on /admin/login: ${onAdmin ? 'present' : 'absent'}`;
});

await step('7. FAQ accordion (keyboard) and Reviews labelling', async () => {
  await open('/faq');
  await waitFor(`!!document.querySelector('main button[aria-expanded]')`, 'accordion');
  await page.evaluate(`document.querySelector('main button[aria-expanded]').focus(); true`);
  await key('Enter', 'Enter', 13);
  await sleep(150);
  const afterEnter = await page.evaluate(`(() => { const b = document.querySelector('main button[aria-expanded]'); const p = document.getElementById(b.getAttribute('aria-controls')); return { expanded: b.getAttribute('aria-expanded'), panelVisible: !p.hidden, text: p.textContent.slice(0, 50) }; })()`);
  await key(' ', 'Space', 32);
  await sleep(150);
  const afterSpace = await page.evaluate(`document.querySelector('main button[aria-expanded]').getAttribute('aria-expanded')`);
  assert(afterEnter.expanded === 'true' && afterEnter.panelVisible && afterSpace === 'false', 'keyboard toggle failed');
  const groups = await page.evaluate(`[...document.querySelectorAll('main section h2')].map((h) => h.textContent)`);

  await open('/reviews');
  if (process.env.E2E_SHARE === '1') {
    // Share mode hides sample reviews; with no verified review there is no reviews section or link.
    await waitFor(`!!document.querySelector('main a[href="/plan-my-safari"]')`, 'reviews fallback');
    const none = await page.evaluate(`({ count: document.querySelectorAll('main figure').length, links: document.querySelectorAll('header a[href="/reviews"], footer a[href="/reviews"]').length, ld: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((s) => /"@type":"(Review|AggregateRating)"/.test(s.textContent)).length })`);
    assert(none.count === 0 && none.links === 0 && none.ld === 0, `sample reviews visible in share mode: ${JSON.stringify(none)}`);
    return `FAQ topics [${groups.join(', ')}]; Enter → expanded "${afterEnter.text}…", Space → collapsed; Reviews (share mode): 0 reviews, 0 nav/footer links, Review JSON-LD scripts: 0, "Plan my trip" shown`;
  }
  await waitFor(`!!document.querySelector('main figure')`, 'reviews');
  const reviews = await page.evaluate(`({ label: __text('[data-sample-reviews]'), count: document.querySelectorAll('main figure').length, ld: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((s) => /"@type":"(Review|AggregateRating)"|"review"|"aggregateRating"/.test(s.textContent)).length })`);
  assert(reviews.label && reviews.ld === 0, 'sample label missing or Review JSON-LD present');
  return `FAQ topics [${groups.join(', ')}]; Enter → expanded "${afterEnter.text}…", Space → collapsed; Reviews: ${reviews.count} reviews, label "${reviews.label}", Review JSON-LD scripts: ${reviews.ld}`;
});

collect();
await page.close();
stack?.stop();
console.log(`\nUnexpected console errors / failed requests: ${consoleProblems.length}`);
for (const p of consoleProblems) console.log(`  ${p}`);
console.log(failures.length || consoleProblems.length ? `\nE2E CONTENT: FAILED (${failures.length} step(s))` : '\nE2E CONTENT: ALL PASSED');
process.exit(failures.length || consoleProblems.length ? 1 : 0);
