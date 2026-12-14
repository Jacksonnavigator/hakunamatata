// End-to-end check of the Phase 3 flows through the real UI in headless Chrome (no npm dependencies):
//  1. Plan My Safari: fill all five steps and submit
//  2. Plan My Safari as a bot: same, with the hidden honeypot field filled
//  3. Booking: choose a tour, date and travellers, submit, land on the confirmation page
//  4. Rate Guide: print to PDF and count pages
// While prices are hidden (SHOW_PRICES off, the default) the booking is a quote request: the suite checks
// that no price appears on any step, that the request is saved, that both emails are logged without
// prices, and that /rate-guide redirects to /plan-my-safari (no PDF).
// Usage: node scripts/e2e-forms.mjs [baseUrl] [--out=dir]
// Without baseUrl it starts its own API + client (lib/e2e-stack.mjs), so a dev-server restart cannot interfere.
// Prints the emails used so records can be checked in the database afterwards.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchPage, sleep } from './lib/cdp.mjs';
import { startStack } from './lib/e2e-stack.mjs';

const args = process.argv.slice(2);
const explicitBase = args.find((a) => !a.startsWith('--'));
const stack = explicitBase ? null : await startStack('forms');
const base = (explicitBase ?? stack.base).replace(/\/$/, '');
// Generated files (rate guide PDF and print screenshot) go to a git-ignored folder by default.
const outDir = args.find((a) => a.startsWith('--out='))?.split('=')[1] ?? 'tmp/e2e-output';
mkdirSync(outDir, { recursive: true });

const showPrices = (await fetch(`${base}/api/site`).then((r) => r.json())).data.showPrices === true;
/** Currency symbols with amounts, USD, and "from <amount>" prices (same rule as check-pages). */
const MONEY = /[$€£]\s?\d|\bUSD\b|US\$|\b(?:US dollars?\s*\d|\d[\d,.]*\s*US dollars?)\b|\b(?:starts? from|from)\s*(?:US)?\$?\s?\d[\d,]*\s*(?:per person|pp\b)/i;
const moneyIn = (text) => text.match(MONEY)?.[0] ?? null;
const run = Date.now().toString(36);
const emails = { plan: `e2e-plan-${run}@example.test`, bot: `e2e-bot-${run}@example.test`, booking: `e2e-booking-${run}@example.test` };
const page = await launchPage();
const failures = [];
const report = {};

// In-page helpers: set values the way a user would, so React and react-hook-form see the events.
const HELPERS = `
window.__set = (sel, value) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error('missing ' + sel);
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  el.dispatchEvent(new Event('blur', { bubbles: true }));
};
window.__click = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error('missing ' + sel); el.click(); };
window.__clickButton = (text) => {
  const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === text);
  if (!b) throw new Error('no button ' + text);
  b.click();
};
window.__heading = () => document.querySelector('main h2#step-heading, main h2#thanks')?.textContent.trim();
true`;

async function waitFor(expr, label, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await page.evaluate(expr)) return;
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${label}`);
}

async function planSafari(email, { bot = false } = {}) {
  await page.load(`${base}/plan-my-safari`);
  await page.evaluate(HELPERS);
  const step = async (title) => waitFor(`(window.__heading() || '').endsWith(${JSON.stringify(title)})`, `step "${title}"`);

  await step('Dates');
  await page.evaluate(`__set('#arrivalDate', '2027-08-01'); __set('#departureDate', '2027-08-06'); __clickButton('Continue')`);
  await step('Travellers');
  await page.evaluate(`__set('#adults', '2'); __set('#children', '0'); __clickButton('Continue')`);
  await step('Interests');
  await page.evaluate(`__click('input[name="interests"][value="SAFARI"]'); __clickButton('Continue')`);
  await step('Budget & comfort');
  await page.evaluate(`__set('#budget', '2000_4000'); __click('input[name="accommodation"][value="MIDRANGE"]'); __clickButton('Continue')`);
  await step('Your details');
  const estimateText = `document.querySelector('[aria-labelledby="estimate-heading"]')?.innerText ?? null`;
  const liveEstimate = await page.evaluate(estimateText);
  const quotePanel = await page.evaluate(`!!document.querySelector('[data-quote-panel]')`);
  const budgetLabel = await page.evaluate(`document.querySelector('#budget option[value="2000_4000"]').textContent`);
  const moneyBeforeSubmit = moneyIn(await page.evaluate('document.body.innerText'));
  await page.evaluate(`
    __set('#name', 'E2E Planner'); __set('#email', ${JSON.stringify(email)}); __set('#phone', '+255 700 000 000');
    __set('#country', 'Tanzania'); __set('#message', 'End-to-end test submission.');
    ${bot ? `__set('#hp-website', 'https://spam.example');` : ''}
    __clickButton('Send my request')`);
  await waitFor(`(window.__heading() || '').startsWith('Thank you')`, 'thank-you screen');
  const finalEstimate = await page.evaluate(estimateText);
  const moneyAfterSubmit = moneyIn(await page.evaluate('document.body.innerText'));
  const flat = (t) => (t === null ? null : t.replace(/\s+/g, ' '));
  return { liveEstimate: flat(liveEstimate), finalEstimate: flat(finalEstimate), quotePanel, budgetLabel, moneyBeforeSubmit, moneyAfterSubmit, consoleProblems: [...page.problems] };
}

async function booking(email) {
  await page.load(`${base}/book?tour=serengeti-6-day-safari`);
  await page.evaluate(HELPERS);
  await waitFor(`document.querySelector('#tourSlug').value === 'serengeti-6-day-safari'`, 'preselected tour');
  const moneyOnForm = moneyIn(await page.evaluate('document.body.innerText'));
  await page.evaluate(`
    __set('#startDate', '2027-09-10'); __set('#adults', '2'); __set('#children', '1');
    __set('#name', 'E2E Booker'); __set('#email', ${JSON.stringify(email)});
    __clickButton(${JSON.stringify(showPrices ? 'Request booking' : 'Request a quote')})`);
  await waitFor(`/^\\/book\\/confirmation\\/HMT-/.test(location.pathname)`, 'confirmation URL');
  await page.waitReady();
  const info = await page.evaluate(`({
    path: location.pathname,
    h1: document.querySelector('main h1')?.textContent,
    deposit: [...document.querySelectorAll('dt')].find((d) => d.textContent.startsWith('Deposit'))?.nextElementSibling?.textContent,
    placeholderNotice: document.querySelector('[role="note"]')?.textContent ?? null,
    firstBankRow: document.querySelector('#deposit ~ dl dd')?.textContent ?? null,
    depositSection: !!document.querySelector('#deposit'),
    money: null,
  })`);
  info.money = moneyIn(await page.evaluate('document.body.innerText + document.title'));
  const reference = info.path.split('/').pop();
  // Saved: the public confirmation endpoint finds the request.
  const saved = await fetch(`${base}/api/bookings/${reference}`).then(async (r) => ({ status: r.status, body: await r.json() }));
  return { ...info, moneyOnForm, reference, saved: { status: saved.status, quoteRequest: saved.body.data?.quoteRequest }, consoleProblems: [...page.problems] };
}

try {
  report.plan = await planSafari(emails.plan);
  report.bot = await planSafari(emails.bot, { bot: true });
  report.booking = await booking(emails.booking);

  if (!showPrices) {
    const p = report.plan;
    if (p.liveEstimate !== null || p.finalEstimate !== null) failures.push('plan: estimate panel shown while prices are hidden');
    if (!p.quotePanel) failures.push('plan: tailored-quote panel missing');
    if (/\$/.test(p.budgetLabel)) failures.push(`plan: budget option shows an amount: ${p.budgetLabel}`);
    for (const k of ['moneyBeforeSubmit', 'moneyAfterSubmit']) if (p[k]) failures.push(`plan: price on page (${k}): ${p[k]}`);
    const b = report.booking;
    if (b.moneyOnForm) failures.push(`booking form: price on page: ${b.moneyOnForm}`);
    if (b.money) failures.push(`booking confirmation: price on page: ${b.money}`);
    if (b.depositSection || b.deposit) failures.push('booking confirmation: deposit details shown for a quote request');
    if (b.h1 !== 'Thank you. We will be in touch soon.') failures.push(`booking confirmation: unexpected heading ${b.h1}`);
    if (b.saved.status !== 200 || b.saved.quoteRequest !== true) failures.push(`booking: request not saved as a quote request (${JSON.stringify(b.saved)})`);
    // Both emails (owner and traveller) are in the API log, without prices, estimates or deposits.
    if (stack) {
      const blocks = readFileSync(stack.apiLog, 'utf8').split('[mail] -----').filter((blk) => blk.includes(b.reference));
      report.bookingEmails = { subjects: blocks.map((blk) => blk.match(/Subject: (.*)/)?.[1]) };
      if (blocks.length !== 2) failures.push(`booking: expected 2 emails for ${b.reference}, found ${blocks.length}`);
      for (const blk of blocks) {
        const m = moneyIn(blk) ?? blk.match(/deposit|estimate/i)?.[0];
        if (m) failures.push(`booking email "${blk.match(/Subject: (.*)/)?.[1]}" mentions "${m}"`);
      }
    }
    // The rate guide is not public: /rate-guide redirects to Plan My Safari.
    await page.load(`${base}/rate-guide`);
    report.rateGuideRedirect = await page.evaluate('location.pathname');
    if (report.rateGuideRedirect !== '/plan-my-safari') failures.push(`/rate-guide did not redirect (landed on ${report.rateGuideRedirect})`);
    report.rateGuideConsole = [...page.problems];
  } else {
  // Rate Guide PDF
  await page.load(`${base}/rate-guide`);
  report.rateGuideConsole = [...page.problems];
  const pdf = await page.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: false });
  const bytes = Buffer.from(pdf.data, 'base64');
  const pdfPath = join(outDir, 'rate-guide.pdf');
  writeFileSync(pdfPath, bytes);
  const pageCount = (bytes.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
  report.rateGuidePdf = { path: pdfPath, bytes: bytes.length, pages: pageCount };
  // Print-media screenshot for a visual check of the print layout
  await page.send('Emulation.setEmulatedMedia', { media: 'print' });
  await page.send('Emulation.setDeviceMetricsOverride', { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
  await sleep(300);
  const shot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(join(outDir, 'rate-guide-print.png'), Buffer.from(shot.data, 'base64'));
  await page.send('Emulation.setEmulatedMedia', { media: '' });
  }
} catch (err) {
  failures.push(String(err));
} finally {
  await page.close();
  stack?.stop();
}

for (const [k, v] of Object.entries(report)) {
  const problems = Array.isArray(v) ? v : v?.consoleProblems;
  if (problems?.length) failures.push(`${k}: console problems: ${problems.join(' | ')}`);
}

console.log(JSON.stringify({ emails, ...report }, null, 2));
if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):\n  - ${failures.join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('\nE2E flows completed with 0 console errors.');
}
