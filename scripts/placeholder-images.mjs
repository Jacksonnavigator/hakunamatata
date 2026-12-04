// Generates lightweight SVG placeholder images for every image path the seed data and page
// content reference, so pages render without broken images until real photography arrives.
// Usage: node scripts/placeholder-images.mjs   (safe to re-run; overwrites placeholders only)
// TODO: confirm with client — replace every file under client/public/images with real photos.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parks } from '../server/prisma/seed-data/parks.ts';
import { routes, tours } from '../server/prisma/seed-data/tours.ts';
import { blogPosts } from '../server/prisma/seed-data/misc.ts';
import { pages } from '../server/src/content/pages.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'client', 'public');

const palettes = [
  ['#e9c57a', '#d9a441', '#8a4f2b', '#1f3a2b'],
  ['#f6efe3', '#dccaa6', '#a0623a', '#264a35'],
  ['#ece0c9', '#e9c57a', '#6e3d21', '#142619'],
  ['#dccaa6', '#c48a26', '#2f5a41', '#1f3a2b'],
];

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

const escapeXml = (s) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

function svg(label, seed) {
  const h = hash(seed);
  const [sky, sun, hill, ground] = palettes[h % palettes.length];
  const sunX = 300 + (h % 1000);
  const ridge = 520 + (h % 80);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="${escapeXml(label)} (placeholder image)">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${sun}"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#s)"/>
<circle cx="${sunX}" cy="360" r="110" fill="${sun}" opacity=".9"/>
<path d="M0 ${ridge} Q400 ${ridge - 120} 800 ${ridge} T1600 ${ridge - 40} V900 H0Z" fill="${hill}" opacity=".85"/>
<path d="M0 700 Q500 620 1000 700 T1600 680 V900 H0Z" fill="${ground}"/>
</svg>
`;
}

const images = new Map();
for (const p of parks) images.set(`/images/parks/${p.slug}.svg`, p.name);
for (const r of routes) images.set(`/images/kilimanjaro/${r.slug}.svg`, r.name);
for (const t of tours) {
  images.set(`/images/tours/${t.slug}.svg`, t.title);
  for (const n of [1, 2, 3]) images.set(`/images/tours/${t.slug}-${n}.svg`, `${t.title} · ${n}`);
}
for (const b of blogPosts) images.set(`/images/blog/${b.slug}.svg`, b.title);
for (const page of Object.values(pages)) {
  images.set(page.heroImage, page.eyebrow);
  for (const s of page.sections) if (s.image) images.set(s.image, s.heading);
}

for (const [path, label] of images) {
  const file = join(root, ...path.split('/').filter(Boolean));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, svg(label, path));
}
console.log(`[placeholder-images] wrote ${images.size} files to client/public/images`);
