// End-to-end check of the Phase 3 flows through the real UI in headless Chrome (no npm dependencies):
//  1. Plan My Safari: fill all five steps and submit
//  2. Plan My Safari as a bot: same, with the hidden honeypot field filled
//  3. Booking: choose a tour, date and travellers, submit, land on the deposit-instructions page
//  4. Rate Guide: print to PDF and count pages
// Usage: node scripts/e2e-forms.mjs [baseUrl] [--out=dir]
// Without baseUrl it starts its own API + client (lib/e2e-stack.mjs), so a dev-server restart cannot interfere.
// Prints the emails used so records can be checked in the database afterwards.
import { mkdirSync, writeFileSync } from 'node:fs';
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
  const liveEstimate = await page.evaluate(`document.querySelector('[aria-labelledby="estimate-heading"]').innerText`);
  await page.evaluate(`
    __set('#name', 'E2E Planner'); __set('#email', ${JSON.stringify(email)}); __set('#phone', '+255 700 000 000');
    __set('#country', 'Tanzania'); __set('#message', 'End-to-end test submission.');
    ${bot ? `__set('#hp-website', 'https://spam.example');` : ''}
    __clickButton('Send my request')`);
  await waitFor(`(window.__heading() || '').startsWith('Thank you')`, 'thank-you screen');
  const finalEstimate = await page.evaluate(`document.querySelector('[aria-labelledby="estimate-heading"]').innerText`);
  return { liveEstimate: liveEstimate.replace(/\s+/g, ' '), finalEstimate: finalEstimate.replace(/\s+/g, ' '), consoleProblems: [...page.problems] };
}

async function booking(email) {
  await page.load(`${base}/book?tour=serengeti-6-day-safari`);
  await page.evaluate(HELPERS);
  await waitFor(`document.querySelector('#tourSlug').value === 'serengeti-6-day-safari'`, 'preselected tour');
  await page.evaluate(`
    __set('#startDate', '2027-09-10'); __set('#adults', '2'); __set('#children', '1');
    __set('#name', 'E2E Booker'); __set('#email', ${JSON.stringify(email)});
    __clickButton('Request booking')`);
  await waitFor(`/^\\/book\\/confirmation\\/HMT-/.test(location.pathname)`, 'confirmation URL');
  await page.waitReady();
  const info = await page.evaluate(`({
    path: location.pathname,
    h1: document.querySelector('main h1')?.textContent,
    deposit: [...document.querySelectorAll('dt')].find((d) => d.textContent.startsWith('Deposit'))?.nextElementSibling?.textContent,
    placeholderNotice: document.querySelector('[role="note"]')?.textContent ?? null,
    firstBankRow: document.querySelector('#deposit ~ dl dd')?.textContent ?? null,
  })`);
  return { ...info, reference: info.path.split('/').pop(), consoleProblems: [...page.problems] };
}

try {
  report.plan = await planSafari(emails.plan);
  report.bot = await planSafari(emails.bot, { bot: true });
  report.booking = await booking(emails.booking);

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
