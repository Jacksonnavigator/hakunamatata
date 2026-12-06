// npm run photos:audit: which image slots still show an SVG placeholder, grouped by page type.
//
// Slots come from the real data: tours, parks, routes and blog posts from the database (server/.env
// DATABASE_URL), page heroes and sections from server/src/content (as served with SHOW_PRICES off),
// and the Home images set in client/src/pages/HomePage.tsx. Each slot is resolved like the site does
// (client/src/lib/standIns.ts): its own photo, else an honest stand-in, else the SVG.
//
//   node scripts/photos-audit.mjs                   counts per group, then every SVG slot
//   node scripts/photos-audit.mjs --no-standins     as if there were no stand-ins (own photos only)
//   node scripts/photos-audit.mjs --live=http://localhost:5273
//       also opens the key pages in headless Chrome (scrolled to the end so deferred cards load) and
//       counts the photos and SVG placeholders actually rendered
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseEnv } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { choosePhoto } = await import(pathToFileURL(join(root, 'client/src/lib/standIns.ts')).href);
const opt = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=');
const useStandIns = !process.argv.includes('--no-standins');

const manifestPath = join(root, 'client/src/generated/photos.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const photo = (s) => (manifest[s] ? { alt: manifest[s].credit?.alt } : undefined);
const resolveSlot = (src, ctx, skip) => (useStandIns ? choosePhoto(src, ctx, photo, skip) : src);

/** Home images set in client code (HomePage.tsx EXPLORE_IMAGES, social tiles, expert); keep in step. */
const HOME_CODE_IMAGES = [
  '/images/pages/safaris.svg', '/images/pages/kilimanjaro.svg', '/images/pages/zanzibar.svg', '/images/pages/parks.svg',
  '/images/pages/about.svg', '/images/pages/tailor-made.svg', '/images/pages/blog.svg', '/images/pages/contact.svg',
  '/images/parks/tarangire.svg', '/images/parks/ngorongoro.svg',
];
const CIRCUIT_PAGES = new Set(['northern-circuit', 'southern-circuit']);
const GROUPS = ['Home sections', 'Tours', 'Parks', 'Kilimanjaro routes', 'Circuits', 'Zanzibar', 'Blog posts', 'Info pages'];

// ---------- data ----------
const serverEnv = existsSync(join(root, 'server/.env')) ? parseEnv(readFileSync(join(root, 'server/.env'), 'utf8')) : {};
process.env.DATABASE_URL ||= serverEnv.DATABASE_URL;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set (server/.env)');
const { PrismaClient } = createRequire(join(root, 'server/package.json'))('@prisma/client');
const prisma = new PrismaClient();
const content = await import(pathToFileURL(join(root, 'server/src/content/pages.ts')).href);
const quote = await import(pathToFileURL(join(root, 'server/src/content/quoteMode.ts')).href);

/** Every /images/...svg string in an object, with its JSON path. */
function imagesIn(value, path = '') {
  if (typeof value === 'string') return /^\/images\/.+\.svg$/.test(value) ? [[path, value]] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => imagesIn(v, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => imagesIn(v, path ? `${path}.${k}` : k));
  return [];
}

const rows = []; // { group, where, src, shown }
const add = (group, where, src, ctx, skip) => {
  const shown = resolveSlot(src, ctx, skip);
  rows.push({ group, where, src, shown });
  return shown;
};

try {
  const tours = await prisma.tour.findMany({
    where: { published: true },
    orderBy: { sortOrder: 'asc' },
    select: { slug: true, category: true, heroImage: true, gallery: true, parks: { select: { slug: true }, orderBy: { sortOrder: 'asc' } }, route: { select: { slug: true } } },
  });
  for (const t of tours) {
    const group = t.category === 'ZANZIBAR' ? 'Zanzibar' : 'Tours';
    const shown = new Set([add(group, `tour ${t.slug} hero`, t.heroImage, t)]);
    (Array.isArray(t.gallery) ? t.gallery : []).forEach((g, i) => shown.add(add(group, `tour ${t.slug} gallery ${i + 1}`, g.src, t, shown)));
  }
  for (const p of await prisma.park.findMany({ orderBy: { sortOrder: 'asc' }, select: { slug: true, heroImage: true } })) add('Parks', `park ${p.slug}`, p.heroImage);
  for (const r of await prisma.kilimanjaroRoute.findMany({ orderBy: { sortOrder: 'asc' }, select: { slug: true, heroImage: true } })) add('Kilimanjaro routes', `route ${r.slug}`, r.heroImage);
  for (const b of await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, category: true, coverImage: true } })) add('Blog posts', `post ${b.slug}`, b.coverImage, b);
} finally {
  await prisma.$disconnect();
}

for (const [slug, page] of Object.entries(content.pages)) {
  if (quote.HIDDEN_IN_QUOTE_MODE.has(slug)) continue; // not public while prices are hidden
  const served = quote.quoteModePage(page);
  const group = slug === 'home' ? 'Home sections' : slug.startsWith('zanzibar') ? 'Zanzibar' : CIRCUIT_PAGES.has(slug) ? 'Circuits' : 'Info pages';
  for (const [path, src] of imagesIn(served)) add(group, `page ${slug} ${path}`, src);
}
for (const src of HOME_CODE_IMAGES) add('Home sections', 'HomePage.tsx', src);

// ---------- report ----------
// One slot = one image path in one group (the same placeholder used twice in a group counts once).
const slots = new Map();
for (const r of rows) {
  const k = `${r.group}|${r.src}`;
  if (!slots.has(k)) slots.set(k, { ...r, uses: [] });
  slots.get(k).uses.push(r.where);
}
const kind = (s) => (s.shown === s.src ? (manifest[s.src] ? 'own' : 'svg') : 'standin');
console.log(`[photos:audit] ${Object.keys(manifest).length} processed photos; stand-ins ${useStandIns ? 'on' : 'off'}\n`);
console.log('Group               Slots  Own photo  Stand-in  SVG');
let tot = { n: 0, own: 0, standin: 0, svg: 0 };
for (const g of GROUPS) {
  const list = [...slots.values()].filter((s) => s.group === g);
  const c = { n: list.length, own: 0, standin: 0, svg: 0 };
  for (const s of list) c[kind(s)]++;
  for (const k of Object.keys(tot)) tot[k] += c[k];
  console.log(`${g.padEnd(20)}${String(c.n).padStart(5)}${String(c.own).padStart(11)}${String(c.standin).padStart(10)}${String(c.svg).padStart(5)}`);
}
console.log(`${'Total'.padEnd(20)}${String(tot.n).padStart(5)}${String(tot.own).padStart(11)}${String(tot.standin).padStart(10)}${String(tot.svg).padStart(5)}`);

console.log('\nStill SVG:');
for (const g of GROUPS) {
  const list = [...slots.values()].filter((s) => s.group === g && kind(s) === 'svg');
  if (list.length) console.log(`  ${g}: ${list.map((s) => s.src.replace(/^\/images\//, '')).join(', ')}`);
}
if (useStandIns) {
  console.log('\nStand-ins:');
  for (const s of [...slots.values()].filter((x) => kind(x) === 'standin')) console.log(`  ${s.src.replace(/^\/images\//, '')} <- ${s.shown.replace(/^\/images\//, '')}`);
}

// ---------- live count on the key pages ----------
const live = opt('live');
if (live) {
  const { launchPage, sleep } = await import(pathToFileURL(join(root, 'scripts/lib/cdp.mjs')).href);
  const page = await launchPage();
  try {
    console.log(`\nRendered on ${live} (1440px, scrolled to the end):`);
    for (const path of ['/', '/safaris', '/parks', '/kilimanjaro', '/zanzibar']) {
      await page.load(`${live}${path}`);
      await page.evaluate(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } })()`);
      await sleep(800);
      const r = await page.evaluate(`(() => {
        const imgs = [...document.querySelectorAll('main img')].map((i) => i.currentSrc || i.src).filter((s) => /\\/images\\//.test(s));
        const svg = imgs.filter((s) => /\\.svg($|\\?)/.test(s));
        return { total: imgs.length, svg: svg.length, list: svg.map((s) => new URL(s).pathname.replace('/images/', '')) };
      })()`);
      console.log(`  ${path.padEnd(13)} ${r.total} images, ${r.total - r.svg} photos, ${r.svg} SVG${r.svg ? `: ${[...new Set(r.list)].join(', ')}` : ''}`);
    }
  } finally {
    await page.close();
  }
}
