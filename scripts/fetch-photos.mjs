// Sources freely licensed photos for the slots in docs/photo-shotlist.md.
//
// Sources: Wikimedia Commons (MediaWiki API) and, as a fallback, the Openverse API (anonymous).
// Licence filter enforced from API metadata: CC0, Public Domain, CC BY, CC BY-SA only. Anything with
// NC/ND, an unknown licence or a restrictions note (personality rights, trademarks...) is rejected.
// No API keys, built-in fetch only, sequential requests with a delay, polite retry on 429.
//
//   node scripts/fetch-photos.mjs candidates --scratch=E:/temp/photos [--slot=parks/serengeti]
//       Writes candidates.json and small preview thumbnails to the scratch folder for visual review.
//   node scripts/fetch-photos.mjs download
//       For each slot chosen in client/photos/selection.json: re-validates the licence, downloads the
//       image into client/photos/<slot>.jpg (git-ignored) and writes client/photos/credits.json.
//   node scripts/fetch-photos.mjs check
//       Fails unless every photo in client/photos has a credits.json entry with an allowed licence.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const photosDir = join(root, 'client/photos');
const selectionPath = join(photosDir, 'selection.json');
const creditsPath = join(photosDir, 'credits.json');
const opt = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=');

// Descriptive User-Agent per the Wikimedia User-Agent policy: project name, purpose and a contact
// address. The address is read from PHOTO_SOURCING_CONTACT (set it to the email in your git config);
// network commands refuse to run without it, so no request goes out with a generic User-Agent.
const CONTACT = process.env.PHOTO_SOURCING_CONTACT?.trim() ?? '';
const USER_AGENT = `HakunaMatataTanzaniaPhotoSourcing/1.0 (photo sourcing for the Hakuna Matata Tanzania website; contact: ${CONTACT}) Node.js-fetch`;
function requireContact() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT)) {
    throw new Error('Set PHOTO_SOURCING_CONTACT to your contact email (the one in your git config) before fetching from Wikimedia/Openverse.');
  }
}
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE_API = 'https://api.openverse.org/v1/images/';
const DELAY_MS = 1200;

/**
 * Slots from docs/photo-shotlist.md. `place` words must appear in the title, description or
 * categories of a candidate (location check before the visual review). Slots that need people are
 * not filled: they need the client's own photos (model releases).
 */
export const SLOTS = [
  { key: 'pages/home', minWidth: 2400, place: ['serengeti'], queries: ['Serengeti plains landscape', 'Serengeti sunset acacia', 'Serengeti National Park landscape'] },
  { key: 'pages/safaris', minWidth: 1600, place: ['tanzania', 'serengeti', 'ngorongoro', 'tarangire', 'manyara', 'ruaha'], queries: ['elephants Tarangire', 'lions Serengeti', 'safari vehicle Serengeti elephants'] },
  // Tanzanian side only: a Tanzanian place must be named, and Kenyan viewpoints are rejected.
  {
    key: 'pages/kilimanjaro', minWidth: 1600,
    place: ['moshi', 'machame', 'marangu', 'shira', 'barafu', 'barranco', 'mweka', 'umbwe', 'rongai', 'lemosho', 'kibo hut', 'horombo', 'mandara', 'karanga', 'uhuru peak', 'stella point', 'arusha', 'siha', 'kilimanjaro region'],
    exclude: ['amboseli', 'kenya', 'kimana', 'tsavo', 'loitokitok'],
    queries: ['Kilimanjaro from Moshi', 'Kibo from Shira plateau', 'Kilimanjaro Barranco camp view Kibo', 'Kilimanjaro Machame route Kibo view', 'Kibo from Horombo hut'],
  },
  { key: 'pages/zanzibar', minWidth: 1600, place: ['zanzibar', 'unguja', 'nungwi', 'stone town', 'kendwa', 'paje'], queries: ['dhow Zanzibar beach', 'Zanzibar beach dhow sail', 'Nungwi beach dhow'] },
  { key: 'tours/serengeti-6-day-safari', minWidth: 1600, place: ['serengeti'], queries: ['wildebeest migration Serengeti', 'cheetah Serengeti kopje', 'Serengeti wildebeest herd'] },
  { key: 'tours/kilimanjaro-lemosho-8-day', minWidth: 1600, place: ['shira', 'lemosho'], queries: ['Shira Plateau Kibo', 'Shira plateau Kilimanjaro', 'Lemosho route Kilimanjaro'] },
  { key: 'tours/zanzibar-6-day-escape', minWidth: 1600, place: ['stone town'], queries: ['Stone Town Zanzibar rooftops', 'Stone Town Zanzibar waterfront', 'Stone Town Zanzibar street door', 'Stone Town seafront dhow', 'Stone Town Zanzibar skyline'] },
  { key: 'tours/ngorongoro-crater-day-safari', minWidth: 1600, place: ['ngorongoro'], queries: ['Ngorongoro Crater rim view', 'Ngorongoro crater panorama', 'black rhino Ngorongoro'] },
  { key: 'tours/tarangire-safari', minWidth: 1600, place: ['tarangire'], queries: ['Tarangire elephants baobab', 'Tarangire National Park elephants', 'Tarangire baobab'] },
  { key: 'tours/nyerere-selous-safari', minWidth: 1600, place: ['selous', 'nyerere', 'rufiji'], queries: ['Rufiji River Selous hippos', 'Selous Game Reserve river', 'Selous boat safari'] },
  { key: 'tours/serengeti-6-day-safari-1', minWidth: 1600, place: ['serengeti'], queries: ['lion Serengeti', 'leopard Serengeti', 'lioness Serengeti'] },
  { key: 'tours/serengeti-6-day-safari-2', needsClient: 'Guests in the tour vehicle: shows identifiable people, needs the client’s own photo with consent' },
  { key: 'tours/serengeti-6-day-safari-3', needsClient: 'Tented camp or lodge “from the trip”: must show the operator’s actual camp, a generic camp would only be a near-match' },
  { key: 'parks/serengeti', minWidth: 1600, place: ['serengeti'], queries: ['Serengeti acacia plain', 'Serengeti landscape acacia tree', 'Serengeti grassland'] },
  { key: 'parks/ngorongoro', minWidth: 1600, place: ['ngorongoro'], queries: ['Ngorongoro Crater lake flamingos', 'Ngorongoro crater Lake Magadi', 'Ngorongoro crater floor'] },
  { key: 'parks/tarangire', minWidth: 1600, place: ['tarangire'], queries: ['Tarangire River elephants', 'Tarangire baobab landscape', 'Tarangire National Park'] },
  { key: 'parks/lake-manyara', minWidth: 1600, place: ['manyara'], queries: ['Lake Manyara flamingos', 'Lake Manyara National Park', 'Lake Manyara tree climbing lion'] },
  { key: 'parks/kilimanjaro', minWidth: 1600, place: ['kilimanjaro'], queries: ['Kilimanjaro forest', 'Mount Kilimanjaro landscape', 'Kilimanjaro National Park'] },
  { key: 'parks/arusha', minWidth: 1600, place: ['arusha national park', 'meru', 'momella', 'momela'], queries: ['Mount Meru giraffe Arusha National Park', 'Momella lakes', 'Arusha National Park'] },
  { key: 'parks/nyerere', minWidth: 1600, place: ['selous', 'nyerere', 'rufiji'], queries: ['Rufiji River', 'Selous Game Reserve lake palms', 'Selous landscape'] },
  { key: 'parks/ruaha', minWidth: 1600, place: ['ruaha'], queries: ['Ruaha National Park', 'Great Ruaha River', 'Ruaha baobab'] },
  { key: 'parks/mahale', minWidth: 1600, place: ['mahale'], queries: ['Mahale Mountains Lake Tanganyika', 'Mahale Mountains National Park', 'Mahale chimpanzee'] },
  { key: 'parks/gombe', minWidth: 1600, place: ['gombe'], queries: ['Gombe Stream National Park', 'Gombe Lake Tanganyika shore', 'Gombe forest'] },
  { key: 'parks/katavi', minWidth: 1600, place: ['katavi', 'katuma'], queries: ['Katavi National Park', 'Katavi buffalo', 'Katavi hippos'] },
  // ---- Coverage pass (December 2026): slots with no honest stand-in, in priority order. ----
  // Home cards and page heroes that are about Tanzania in general: a named-place landscape.
  { key: 'pages/why-us', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'tarangire', 'manyara', 'ruaha', 'arusha'], queries: ['Serengeti road plains', 'Serengeti kopje landscape', 'Ngorongoro Crater road'] },
  { key: 'pages/rate-guide', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'tarangire', 'manyara'], queries: ['Serengeti zebras plains', 'Ngorongoro Crater floor wildebeest', 'Serengeti giraffe acacia'] },
  { key: 'pages/reviews', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'tarangire', 'manyara', 'ruaha'], queries: ['Serengeti sunrise', 'Ngorongoro Crater sunrise', 'Serengeti balloon'] },
  { key: 'pages/tailor-made', minWidth: 1600, place: ['meru', 'arusha', 'natron', 'lengai', 'eyasi'], queries: ['Mount Meru Arusha National Park', 'Lake Natron landscape', 'Ol Doinyo Lengai'] },
  { key: 'pages/blog', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'tarangire', 'manyara'], queries: ['Serengeti lion kopje', 'Serengeti cheetah', 'Tarangire baobab tree'] },
  { key: 'pages/contact', minWidth: 1600, place: ['arusha', 'meru'], queries: ['Mount Meru from Arusha', 'Arusha Mount Meru', 'Arusha Tanzania landscape'] },
  // Parks without a photo (no stand-in: another park would be a different destination).
  { key: 'parks/mikumi', minWidth: 1600, place: ['mikumi'], queries: ['Mikumi National Park', 'Mikumi elephants', 'Mikumi giraffe'] },
  { key: 'parks/saadani', minWidth: 1600, place: ['saadani'], queries: ['Saadani National Park', 'Saadani beach', 'Saadani Wami River'] },
  { key: 'parks/udzungwa', minWidth: 1600, place: ['udzungwa', 'sanje'], queries: ['Udzungwa Mountains National Park', 'Sanje waterfall Udzungwa', 'Udzungwa forest'] },
  { key: 'parks/mkomazi', minWidth: 1600, place: ['mkomazi'], queries: ['Mkomazi National Park', 'Mkomazi landscape', 'Mkomazi Game Reserve'] },
  { key: 'parks/kitulo', minWidth: 1600, place: ['kitulo'], queries: ['Kitulo National Park', 'Kitulo plateau flowers', 'Kitulo plateau'] },
  { key: 'parks/rubondo-island', minWidth: 1600, place: ['rubondo'], queries: ['Rubondo Island', 'Rubondo Island National Park', 'Rubondo Lake Victoria'] },
  { key: 'parks/saanane-island', minWidth: 1600, place: ['saanane', 'saa nane'], queries: ['Saanane Island', 'Saa Nane Island Mwanza', 'Saanane Island National Park'] },
  { key: 'parks/burigi-chato', minWidth: 1600, place: ['burigi', 'chato'], queries: ['Burigi-Chato National Park', 'Lake Burigi', 'Burigi Game Reserve'] },
  { key: 'parks/ibanda-kyerwa', minWidth: 1600, place: ['ibanda', 'kyerwa'], queries: ['Ibanda-Kyerwa National Park', 'Kyerwa Kagera', 'Ibanda Game Reserve'] },
  { key: 'parks/rumanyika-karagwe', minWidth: 1600, place: ['rumanyika', 'karagwe'], queries: ['Rumanyika-Karagwe National Park', 'Karagwe Kagera landscape', 'Rumanyika Game Reserve'] },
  { key: 'parks/kigosi', minWidth: 1600, place: ['kigosi'], queries: ['Kigosi National Park', 'Kigosi Game Reserve', 'Kigosi Moyowosi'] },
  { key: 'parks/ugalla-river', minWidth: 1600, place: ['ugalla'], queries: ['Ugalla River National Park', 'Ugalla River', 'Ugalla Game Reserve'] },
  // Kilimanjaro routes: a place on that route must be named (Tanzanian side only).
  { key: 'kilimanjaro/lemosho', minWidth: 1600, place: ['lemosho', 'shira', 'londorossi', 'mti mkubwa'], exclude: ['amboseli', 'kenya'], queries: ['Lemosho route Kilimanjaro', 'Shira camp Kilimanjaro', 'Lemosho forest Kilimanjaro'] },
  { key: 'kilimanjaro/machame', minWidth: 1600, place: ['machame', 'barranco', 'karanga', 'barafu'], exclude: ['amboseli', 'kenya'], queries: ['Barranco Wall Kilimanjaro', 'Machame route Kilimanjaro', 'Barranco camp Kilimanjaro'] },
  { key: 'kilimanjaro/northern-circuit', minWidth: 1600, place: ['northern circuit', 'moir', 'pofu', 'buffalo camp', 'school hut', 'lava tower'], exclude: ['amboseli', 'kenya'], queries: ['Moir hut Kilimanjaro', 'Kilimanjaro northern circuit', 'Lava Tower Kilimanjaro'] },
  { key: 'kilimanjaro/rongai', minWidth: 1600, place: ['rongai', 'mawenzi', 'kikelewa'], exclude: ['amboseli', 'kenya'], queries: ['Rongai route Kilimanjaro', 'Mawenzi Kilimanjaro', 'Mawenzi tarn'] },
  { key: 'kilimanjaro/marangu', minWidth: 1600, place: ['marangu', 'mandara', 'horombo', 'kibo hut', 'gilman'], exclude: ['amboseli', 'kenya'], queries: ['Horombo hut Kilimanjaro', 'Mandara hut Kilimanjaro', 'Marangu route Kilimanjaro'] },
  // Zanzibar items with a subject of their own (the island photo stands in until then).
  { key: 'pages/zanzibar-beaches', minWidth: 1600, place: ['nungwi', 'kendwa', 'paje', 'jambiani', 'matemwe', 'kiwengwa', 'michamvi', 'zanzibar'], queries: ['Nungwi beach Zanzibar', 'Paje beach Zanzibar', 'Kendwa beach Zanzibar'] },
  { key: 'pages/zanzibar-mnemba', minWidth: 1600, place: ['mnemba'], queries: ['Mnemba Island', 'Mnemba atoll Zanzibar', 'Mnemba Island reef'] },
  { key: 'pages/zanzibar-jozani', minWidth: 1600, place: ['jozani'], queries: ['Jozani forest red colobus', 'Jozani Chwaka Bay National Park', 'Jozani forest Zanzibar'] },
  // The rest: info-page heroes (a named-place landscape fits a general page).
  { key: 'pages/faq', minWidth: 1600, place: ['ngorongoro', 'serengeti', 'tarangire'], queries: ['Ngorongoro Crater floor zebra', 'Serengeti wildebeest river', 'Tarangire landscape'] },
  { key: 'pages/travel-info', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'arusha', 'manyara'], queries: ['Serengeti airstrip', 'Serengeti road', 'Lake Manyara escarpment'] },
  { key: 'pages/plan-my-safari', minWidth: 1600, place: ['ruaha', 'tarangire', 'serengeti', 'ngorongoro'], queries: ['Ruaha baobab landscape', 'Tarangire baobab landscape', 'Serengeti plains wildebeest'] },
  { key: 'pages/book', minWidth: 1600, place: ['ngorongoro', 'serengeti', 'tarangire', 'manyara', 'ruaha'], queries: ['Ngorongoro crater rim', 'Serengeti sunset', 'Tarangire sunset'] },
  { key: 'pages/responsible-tourism', minWidth: 1600, place: ['serengeti', 'ngorongoro', 'tarangire', 'ruaha', 'mkomazi'], queries: ['Serengeti grassland conservation', 'Ngorongoro highlands', 'Tarangire elephants'] },
  { key: 'pages/our-guides', needsClient: 'The company’s own guides: identifiable people, needs the client’s own photo with consent' },
  { key: 'pages/our-safari-vehicles', needsClient: 'The company’s own Land Cruisers: a generic vehicle would misrepresent the fleet' },
  { key: 'pages/our-story', needsClient: 'The founders and team: identifiable people, needs the client’s own photo with consent' },
  { key: 'pages/camping-safaris', needsClient: 'The company’s own camp and tents: a generic camp would misrepresent what guests get' },
  { key: 'pages/cultural-experiences', needsClient: 'Hadzabe, Datoga and Maasai communities: people, needs photos taken with the community’s consent' },
  { key: 'pages/about', needsClient:'The real team and vehicles at the Arusha office: identifiable people, needs the client’s own photo with consent' },
];

// ---------- licence filter ----------

const strip = (html = '') => String(html).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

/** Returns { ok: true, name, url, requiresAttribution } or { ok: false, reason } from Commons extmetadata. */
export function commonsLicence(meta) {
  const v = (k) => strip(meta?.[k]?.value ?? '');
  const code = v('License').toLowerCase();
  const short = v('LicenseShortName');
  const restrictions = v('Restrictions');
  const all = `${code} ${short} ${v('UsageTerms')}`.toLowerCase();
  if (restrictions) return { ok: false, reason: `restrictions note: ${restrictions}` };
  if (v('NonFree').toLowerCase() === 'true') return { ok: false, reason: 'non-free file' };
  if (/\bnc\b|-nc|noncommercial|non-commercial|\bnd\b|-nd|noderiv|fair use|all rights reserved/.test(all)) return { ok: false, reason: `excluded licence: ${short || code}` };
  let ok = false;
  if (/^cc0(-1\.0)?$/.test(code) || /^cc0/i.test(short)) ok = true;
  else if (/^pd($|-)/.test(code) || /^public domain$/i.test(short)) ok = true;
  else if (/^cc-by(-sa)?-\d(\.\d)?(-[a-z]{2})?$/.test(code)) ok = true;
  if (!ok) return { ok: false, reason: `licence not in allowed list: ${short || code || 'missing'}` };
  // Some Commons pages give http:// licence links; always link the https version.
  const url = (v('LicenseUrl') || (/^pd/.test(code) ? 'https://creativecommons.org/publicdomain/mark/1.0/' : '')).replace(/^http:\/\//, 'https://');
  if (!url && /^cc/.test(code)) return { ok: false, reason: 'licence URL missing' };
  return { ok: true, name: short, url, requiresAttribution: /^cc-by/.test(code) };
}

export function openverseLicence(item) {
  const l = String(item.license ?? '').toLowerCase();
  if (!['cc0', 'pdm', 'by', 'by-sa'].includes(l)) return { ok: false, reason: `licence not in allowed list: ${l || 'missing'}` };
  const name = l === 'cc0' ? 'CC0 1.0' : l === 'pdm' ? 'Public Domain Mark 1.0' : `CC ${l.toUpperCase()} ${item.license_version ?? ''}`.trim();
  if (!item.license_url) return { ok: false, reason: 'licence URL missing' };
  return { ok: true, name, url: item.license_url, requiresAttribution: l.startsWith('by') };
}

const ALLOWED_CREDIT = /^(CC0( 1\.0)?|Public domain|Public Domain Mark 1\.0|CC BY(-SA)? \d(\.\d)?( [A-Za-z]+)?)$/;

/** Author names from Commons sometimes carry talk-page links: keep the name only. */
const cleanAuthor = (a) => String(a).replace(/[\s\u00a0]*\((talk|Diskussion|discussion|contribs|Beiträge)\)/gi, '').trim();

// ---------- HTTP ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
let lastReason = '';

async function get(url, as = 'json') {
  requireContact();
  for (let attempt = 1; attempt <= 3; attempt++) {
    await sleep(DELAY_MS);
    let reason;
    try {
      // A stalled connection must not hang the run: give up on one attempt after 30 s.
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30_000) });
      if (res.ok) {
        failures = 0;
        return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
      }
      reason = `HTTP ${res.status}`;
      if (res.status === 429 || res.status >= 500) {
        const wait = Math.min(60, Number(res.headers.get('retry-after')) || 5 * attempt) * 1000;
        console.warn(`[fetch] ${reason} for ${new URL(url).host}, waiting ${wait / 1000}s`);
        await sleep(wait);
      } else {
        throw new Error(`${reason} for ${url}`);
      }
    } catch (e) {
      if (String(e.message).startsWith('HTTP ')) throw e;
      reason = reason ?? `network: ${e.cause?.code ?? e.message}`;
    }
    failures = reason === lastReason ? failures + 1 : 1;
    lastReason = reason;
    if (failures >= 3) throw new Error(`Stopping: 3 failures in a row for the same reason (${reason}).`);
  }
  throw new Error(`Gave up on ${url}`);
}

// ---------- Commons ----------

async function commonsSearch(query, thumbWidth = 480) {
  const p = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', generator: 'search', gsrnamespace: '6',
    gsrsearch: `${query} filetype:bitmap`, gsrlimit: '25', prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(thumbWidth),
  });
  const data = await get(`${COMMONS_API}?${p}`);
  return (data.query?.pages ?? []).sort((a, b) => a.index - b.index);
}

async function commonsFile(title, width) {
  const p = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', titles: title, prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(width),
  });
  const page = (await get(`${COMMONS_API}?${p}`)).query?.pages?.[0];
  if (!page || page.missing) throw new Error(`${title}: not found on Commons`);
  return page;
}

function describeCommons(page, slot) {
  const ii = page.imageinfo?.[0];
  if (!ii) return { reject: 'no image info' };
  const meta = ii.extmetadata ?? {};
  const text = `${page.title} ${strip(meta.ImageDescription?.value)} ${strip(meta.Categories?.value)} ${strip(meta.ObjectName?.value)}`.toLowerCase();
  const licence = commonsLicence(meta);
  const base = { source: 'commons', title: page.title, width: ii.width, height: ii.height, page: ii.descriptionurl, thumb: ii.thumburl };
  if (!/jpeg|png/.test(ii.mime)) return { ...base, reject: `type ${ii.mime}` };
  if (!licence.ok) return { ...base, reject: licence.reason };
  if (ii.width < slot.minWidth) return { ...base, reject: `too small (${ii.width}px < ${slot.minWidth}px)` };
  if (ii.width < ii.height * 1.2) return { ...base, reject: 'not landscape' };
  if (/ai[- ]generated|midjourney|dall-?e|stable diffusion/.test(text)) return { ...base, reject: 'AI-generated' };
  if (/watermark/.test(text)) return { ...base, reject: 'watermark noted' };
  if (!slot.place.some((w) => text.includes(w))) return { ...base, reject: `location not named (${slot.place.join('/')})` };
  const excluded = (slot.exclude ?? []).find((w) => text.includes(w));
  if (excluded) return { ...base, reject: `excluded place (${excluded})` };
  return { ...base, licence: licence.name, author: strip(meta.Artist?.value) || strip(meta.Credit?.value) || 'Unknown' };
}

// ---------- Openverse (fallback) ----------

async function openverseSearch(query, slot) {
  const p = new URLSearchParams({ q: query, license: 'cc0,pdm,by,by-sa', aspect_ratio: 'wide', size: 'large', page_size: '20', mature: 'false' });
  const data = await get(`${OPENVERSE_API}?${p}`);
  return (data.results ?? []).map((it) => {
    const licence = openverseLicence(it);
    const text = `${it.title} ${(it.tags ?? []).map((t) => t.name).join(' ')}`.toLowerCase();
    const base = { source: 'openverse', id: it.id, title: it.title, width: it.width, height: it.height, page: it.foreign_landing_url, thumb: it.thumbnail, provider: it.provider };
    if (!licence.ok) return { ...base, reject: licence.reason };
    if (!it.width || it.width < slot.minWidth) return { ...base, reject: `too small (${it.width}px)` };
    if (!slot.place.some((w) => text.includes(w))) return { ...base, reject: 'location not named' };
    if ((slot.exclude ?? []).some((w) => text.includes(w))) return { ...base, reject: 'excluded place' };
    return { ...base, licence: licence.name, author: it.creator || 'Unknown' };
  });
}

// ---------- commands ----------

const slotsFor = () => SLOTS.filter((s) => !opt('slot') || s.key === opt('slot'));

async function candidates() {
  const scratch = opt('scratch');
  if (!scratch) throw new Error('--scratch=<folder> is required (keep large temp files off C:)');
  mkdirSync(join(scratch, 'thumbs'), { recursive: true });
  const outPath = join(scratch, 'candidates.json');
  const all = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : {};
  for (const slot of slotsFor()) {
    if (!opt('slot') && all[slot.key]) continue; // resume: already collected
    if (slot.needsClient) {
      all[slot.key] = { needsClient: slot.needsClient };
      console.log(`${slot.key}: needs client photo`);
      continue;
    }
    const seen = new Map();
    const rejected = {};
    for (const q of slot.queries) {
      for (const page of await commonsSearch(q)) {
        if (seen.has(page.title)) continue;
        const c = describeCommons(page, slot);
        if (c.reject) rejected[c.reject.split(' (')[0].split(':')[0]] = (rejected[c.reject.split(' (')[0].split(':')[0]] ?? 0) + 1;
        else seen.set(page.title, c);
      }
    }
    if (seen.size < 3) {
      // Openverse is only the fallback: if it is unavailable, keep the Commons results and say so.
      for (const q of slot.queries.slice(0, 2)) {
        try {
          for (const c of await openverseSearch(q, slot)) if (!c.reject && !seen.has(c.id)) seen.set(c.id, c);
        } catch (e) {
          console.warn(`[fetch] ${slot.key}: Openverse unavailable (${e.message}); Commons results only`);
          break;
        }
      }
    }
    const list = [];
    for (const c of [...seen.values()].slice(0, 12)) {
      c.n = list.length + 1;
      c.file = `thumbs/${slot.key.replace('/', '__')}-${c.n}.jpg`;
      try {
        writeFileSync(join(scratch, c.file), await get(c.thumb, 'buffer'));
        list.push(c);
      } catch (e) {
        if (e.message.startsWith('Stopping')) throw e;
        console.warn(`[fetch] ${slot.key}: preview unavailable for ${c.title} (${e.message}); candidate dropped`);
      }
    }
    all[slot.key] = { candidates: list, rejected };
    writeFileSync(outPath, JSON.stringify(all, null, 2));
    console.log(`${slot.key}: ${list.length} candidate(s); rejected ${JSON.stringify(rejected)}`);
  }
}

async function download() {
  const selection = JSON.parse(readFileSync(selectionPath, 'utf8'));
  const previous = existsSync(creditsPath) ? JSON.parse(readFileSync(creditsPath, 'utf8')) : {};
  const credits = {};
  const save = () => writeFileSync(creditsPath, `${JSON.stringify(credits, null, 2)}\n`);
  for (const slot of SLOTS) {
    const sel = selection[slot.key];
    if (!sel || slot.needsClient) continue;
    // Incremental: keep a photo already downloaded for the same Commons file (no request needed).
    const prev = previous[`${slot.key}.jpg`];
    if (prev && prev.sourceTitle === sel.title && existsSync(join(photosDir, `${slot.key}.jpg`))) {
      const author = cleanAuthor(prev.author);
      credits[`${slot.key}.jpg`] = {
        ...prev,
        author,
        licenceUrl: prev.licenceUrl?.replace(/^http:\/\//, 'https://'),
        attribution: prev.attribution.replace(prev.author, author).replace(/\(http:\/\//g, '(https://'),
        ...(sel.alt ? { alt: sel.alt } : {}),
      };
      if (!sel.alt) delete credits[`${slot.key}.jpg`].alt;
      continue;
    }
    if (sel.source !== 'commons') throw new Error(`${slot.key}: only Commons downloads are implemented`);
    const fetchWidth = Math.max(slot.minWidth, 2400);
    const page = await commonsFile(sel.title, fetchWidth);
    const ii = page.imageinfo[0];
    const meta = ii.extmetadata ?? {};
    const licence = commonsLicence(meta);
    if (!licence.ok) throw new Error(`${slot.key}: ${sel.title} rejected: ${licence.reason}`);
    if (ii.width < slot.minWidth) throw new Error(`${slot.key}: ${sel.title} is only ${ii.width}px wide`);
    // A server-scaled copy of the original (same file, same licence) at the size the pipeline needs.
    const url = ii.width > fetchWidth ? ii.thumburl : ii.url;
    const dest = join(photosDir, `${slot.key}.jpg`);
    mkdirSync(dirname(dest), { recursive: true });
    const bytes = await get(url, 'buffer');
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error(`${slot.key}: download is not a JPEG`);
    writeFileSync(dest, bytes);
    const author = cleanAuthor(strip(meta.Artist?.value) || 'Unknown');
    // Authors who add their own credit conditions (placement, notification...) need a human decision.
    if (author.length > 100 || /please|credit|contact|permission/i.test(author)) throw new Error(`${slot.key}: author field has extra conditions, choose another image: ${author.slice(0, 120)}`);
    const title = page.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '');
    credits[`${slot.key}.jpg`] = {
      title,
      author,
      licence: licence.name,
      licenceUrl: licence.url,
      url: ii.descriptionurl,
      attribution: `“${title}” by ${author}, ${licence.name}${licence.url ? ` (${licence.url})` : ''}, via Wikimedia Commons`,
      requiresAttribution: licence.requiresAttribution,
      sourceTitle: page.title,
      // Optional photo-specific alt text (what the photo shows), used instead of the page's generic alt.
      ...(sel.alt ? { alt: sel.alt } : {}),
    };
    save(); // after every file, so an interrupted run keeps credits in step with the photos
    console.log(`${slot.key}.jpg <- ${page.title} (${ii.width}x${ii.height} original, ${Math.round(bytes.length / 1024)} KB downloaded, ${licence.name})`);
  }
  save();
  console.log(`credits.json: ${Object.keys(credits).length} entr${Object.keys(credits).length === 1 ? 'y' : 'ies'}`);
  check();
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : /\.(jpe?g|png)$/i.test(d.name) ? [join(dir, d.name)] : []));
}

function check() {
  const credits = existsSync(creditsPath) ? JSON.parse(readFileSync(creditsPath, 'utf8')) : {};
  const problems = [];
  for (const f of walk(photosDir)) {
    const rel = relative(photosDir, f).split(sep).join('/');
    const c = credits[rel];
    if (!c) problems.push(`${rel}: no credits.json entry (licence unknown)`);
    else {
      if (!ALLOWED_CREDIT.test(c.licence ?? '')) problems.push(`${rel}: licence "${c.licence}" is not in the allowed list`);
      if (!c.url || !/^https:\/\//.test(c.url)) problems.push(`${rel}: source URL missing`);
      if (c.requiresAttribution && (!c.author || !c.licenceUrl || !c.attribution)) problems.push(`${rel}: attribution incomplete`);
    }
  }
  if (problems.length) {
    console.error(`[check] ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`[check] ${walk(photosDir).length} photo(s), every one has an allowed licence recorded in credits.json.`);
}

const cmd = process.argv[2];
if (cmd === 'candidates') await candidates();
else if (cmd === 'download') await download();
else if (cmd === 'check') check();
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.error('Usage: node scripts/fetch-photos.mjs candidates --scratch=<dir> | download | check');
  process.exit(1);
}
