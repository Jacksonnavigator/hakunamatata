// Full-page screenshots in headless Chrome (no npm dependencies).
// Usage: node scripts/screenshot.mjs --out=dir --prefix=before [--base=http://localhost:5173] /path@1440 /path@375 ...
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchPage, sleep } from './lib/cdp.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=') ?? d;
const base = opt('base', 'http://localhost:5173').replace(/\/$/, '');
const out = opt('out', 'screenshots');
const prefix = opt('prefix', 'shot');
const targets = args.filter((a) => !a.startsWith('--'));
mkdirSync(out, { recursive: true });

const page = await launchPage();
for (const t of targets) {
  const [path, w] = t.split('@');
  const width = Number(w) || 1440;
  await page.load(base + path, { width });
  // Scroll through so lazy images load, then back to the top.
  await page.evaluate(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); })()`);
  // Sticky/fixed elements render at the scroll position in beyond-viewport captures; pin them to the top of the document.
  await page.evaluate(`document.querySelectorAll('header').forEach((h) => { h.style.position = 'relative'; }); true`);
  await sleep(800);
  const height = await page.evaluate('Math.ceil(document.documentElement.scrollHeight)');
  // Chrome cannot capture more than ~16k px in one image: split very tall pages into numbered parts.
  const PART = 14000;
  const parts = Math.ceil(height / PART);
  const stem = `${prefix}-${path === '/' ? 'home' : path.replace(/\W+/g, '-').replace(/^-|-$/g, '')}-${width}`;
  for (let i = 0; i < parts; i++) {
    const y = i * PART;
    const h = Math.min(PART, height - y);
    const { data } = await page.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y, width, height: h, scale: 1 },
    });
    const name = parts > 1 ? `${stem}-part${i + 1}.png` : `${stem}.png`;
    writeFileSync(join(out, name), Buffer.from(data, 'base64'));
    console.log(`${name}: ${width}x${h}${parts > 1 ? ` (y ${y} of ${height})` : ''}${page.problems.length ? ` (problems: ${page.problems.join('; ')})` : ''}`);
  }
}
await page.close();
