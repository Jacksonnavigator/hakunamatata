// Builds responsive photo variants with the local headless Chrome (canvas resize + encode), so no
// image library dependency is needed.
//
//   client/photos/<dir>/<name>.jpg|jpeg|png   (originals, same path/name as the SVG placeholder)
//     -> client/public/images/<dir>/<name>-{480,960,1600}.{webp,jpg}
//     -> client/src/generated/photos.json   (manifest read by the <Img> component)
//
// The manifest is keyed by the placeholder path the database uses (/images/<dir>/<name>.svg), so a
// photo replaces its placeholder everywhere without any data change. Images without a photo keep
// their SVG. Size budget per file: 400 KB for page heroes (pages/*), 200 KB otherwise; the JPEG/WebP
// quality is lowered step by step until each file fits, and the script fails if one cannot.
//
// Incremental: a photo whose original is unchanged (same content hash, recorded in the manifest as
// "source") and whose output files all exist is not encoded again; only its credit is refreshed from
// credits.json. The manifest is saved after every photo, so an interrupted run keeps its progress.
//
// Usage: node scripts/process-photos.mjs [--limit=N] [--force] [--src=client/photos] [--out=client/public/images] [--manifest=client/src/generated/photos.json]
//   --limit=N  encode at most N new or changed photos in this run (run again for the next batch)
//   --force    encode every photo again
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchPage } from './lib/cdp.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const opt = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const arg = (name, fallback) => resolve(root, opt(name) ?? fallback);
const srcDir = arg('src', 'client/photos');
const outDir = arg('out', 'client/public/images');
const manifestPath = arg('manifest', 'client/src/generated/photos.json');
const force = process.argv.includes('--force');
const limit = opt('limit') ? Number(opt('limit')) : Infinity;
if (!(limit > 0)) throw new Error('--limit must be a positive number');

export const WIDTHS = [480, 960, 1600];
const KB = 1024;
const budgetFor = (key) => (key.startsWith('pages/') ? 400 * KB : 200 * KB);
const QUALITIES = [0.82, 0.76, 0.7, 0.64, 0.58, 0.52];

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((d) => {
      const p = join(dir, d.name);
      return d.isDirectory() ? walk(p) : /\.(jpe?g|png)$/i.test(d.name) ? [p] : [];
    });
}

const credits = existsSync(join(srcDir, 'credits.json')) ? JSON.parse(readFileSync(join(srcDir, 'credits.json'), 'utf8')) : {};
const previous = existsSync(manifestPath) && !force ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const files = walk(srcDir);
const manifest = {};
const save = () => {
  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
};
/** Every output file of a manifest entry is on disk. */
const outputsExist = (entry) =>
  Array.isArray(entry?.widths) && entry.widths.every((w) => ['webp', 'jpg'].every((ext) => existsSync(join(outDir, `${entry.base.replace(/^\/images\//, '')}-${w}.${ext}`))));
const withCredit = (entry, rel) => {
  const { credit, ...rest } = entry;
  return { ...rest, ...(credits[rel] ? { credit: credits[rel] } : {}) };
};

let page;
let encoded = 0;
let kept = 0;
let deferred = 0;
try {
  for (const [i, file] of files.entries()) {
    // tours/serengeti-6-day-safari.jpg -> key "tours/serengeti-6-day-safari"
    const rel = relative(srcDir, file).split(sep).join('/');
    const key = rel.slice(0, -extname(rel).length);
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(key)) throw new Error(`${rel}: use lowercase letters, digits and hyphens only`);
    const mkey = `/images/${key}.svg`;
    const bytes = readFileSync(file);
    const source = createHash('sha1').update(bytes).digest('hex').slice(0, 16);
    const prev = previous[mkey];
    // Unchanged (entries from before hashes were recorded are adopted when their files exist).
    if (prev && (prev.source === source || !prev.source) && outputsExist(prev)) {
      manifest[mkey] = withCredit({ ...prev, source }, rel);
      kept++;
      continue;
    }
    if (encoded >= limit) {
      // Not this batch: keep the previous version if there is one, so the site does not lose it.
      if (prev && outputsExist(prev)) manifest[mkey] = withCredit(prev, rel);
      deferred++;
      continue;
    }
    page ??= await launchPage();
    const budget = budgetFor(key);
    const mime = /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';
    const b64 = bytes.toString('base64');

    const result = await page.evaluate(`(async () => {
      const bytes = Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bytes], { type: '${mime}' }));
      // Dominant colour: average of a 16x16 downsample.
      const s = new OffscreenCanvas(16, 16).getContext('2d');
      s.drawImage(bmp, 0, 0, 16, 16);
      const px = s.getImageData(0, 0, 16, 16).data;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
      const n = px.length / 4, hex = (v) => Math.round(v / n).toString(16).padStart(2, '0');
      const toB64 = async (blob) => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
      const widths = ${JSON.stringify(WIDTHS)}.filter((w) => w <= bmp.width);
      if (widths.length === 0) widths.push(bmp.width);
      const out = [];
      const encode = async (w) => {
        const h = Math.round((bmp.height * w) / bmp.width);
        const c = new OffscreenCanvas(w, h);
        const ctx = c.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bmp, 0, 0, w, h);
        const res = [];
        for (const type of ['image/webp', 'image/jpeg']) {
          let blob, q;
          for (q of ${JSON.stringify(QUALITIES)}) {
            blob = await c.convertToBlob({ type, quality: q });
            if (blob.size <= ${budget}) break;
          }
          res.push({ w, h, type, q, size: blob.size, blob });
        }
        return res;
      };
      for (const target of widths) {
        // Very detailed photos may not fit the budget at full width: step the width down 10% at a time.
        let w = target, res = await encode(w);
        while (res.some((r) => r.size > ${budget}) && w > target * 0.6) res = await encode((w = Math.round(w * 0.9)));
        for (const r of res) out.push({ w: r.w, h: r.h, type: r.type, q: r.q, size: r.size, target, data: await toB64(r.blob) });
      }
      return { width: bmp.width, height: bmp.height, color: '#' + hex(r) + hex(g) + hex(b), out };
    })()`);

    mkdirSync(dirname(join(outDir, key)), { recursive: true });
    const sizes = [];
    for (const o of result.out) {
      if (o.size > budget) throw new Error(`${rel}: ${o.w}px ${o.type} is ${Math.round(o.size / KB)} KB even at quality ${o.q} (budget ${budget / KB} KB)`);
      const ext = o.type === 'image/webp' ? 'webp' : 'jpg';
      writeFileSync(join(outDir, `${key}-${o.w}.${ext}`), Buffer.from(o.data, 'base64'));
      sizes.push(`${o.w}.${ext} ${Math.round(o.size / KB)}KB q${o.q}${o.w !== o.target ? ` (reduced from ${o.target}px to fit budget)` : ''}`);
    }
    const widths = [...new Set(result.out.map((o) => o.w))];
    manifest[mkey] = withCredit({ base: `/images/${key}`, widths, width: result.width, height: result.height, color: result.color, source }, rel);
    encoded++;
    // Keep entries for files not reached yet, then save: an interrupted run loses nothing.
    for (const [k, v] of Object.entries(previous)) if (!(k in manifest) && outputsExist(v)) manifest[k] = v;
    save();
    console.log(`[photos] ${i + 1}/${files.length} ${rel} (${result.width}x${result.height}, ${result.color}): ${sizes.join(', ')}`);
  }
} finally {
  await page?.close();
}

// Entries whose original was removed are dropped (they were only kept above while the run was in progress).
for (const k of Object.keys(manifest)) if (!files.some((f) => `/images/${relative(srcDir, f).split(sep).join('/').replace(/\.[a-z]+$/i, '')}.svg` === k)) delete manifest[k];
// Stable order: the same order as the files.
const ordered = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
for (const k of Object.keys(manifest)) delete manifest[k];
Object.assign(manifest, ordered);

// Credits for photos that were removed are dropped with them; warn about orphaned entries.
for (const k of Object.keys(credits)) if (!files.some((f) => relative(srcDir, f).split(sep).join('/') === k)) console.warn(`[photos] credits.json: no photo for "${k}"`);

save();
if (files.length === 0) console.log(`[photos] no photos in ${relative(root, srcDir) || srcDir}: every image keeps its SVG placeholder.`);
console.log(`[photos] ${encoded} encoded, ${kept} unchanged (skipped), ${deferred} left for the next run${deferred ? ' (run again for the next batch)' : ''}`);
console.log(`[photos] manifest: ${Object.keys(manifest).length} photo(s) -> ${relative(root, manifestPath)}`);
if (process.argv.includes('--clean-test-output')) rmSync(outDir, { recursive: true, force: true });
