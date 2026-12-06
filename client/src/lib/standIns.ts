// Honest photo fallbacks: which real photo may stand in for an image slot that has no photo of its
// own, before the SVG placeholder is shown. A stand-in always shows the same destination (a park the
// tour actually visits, the mountain for a Kilimanjaro route, the island for a Zanzibar item), never
// a different one. Pure and dependency-free: used by the <Img> helpers and by scripts/photos-audit.mjs.
//
// Alt text: a stand-in is only used when its photo carries its own alt text (credits.json "alt"),
// which describes what the photo really shows; <Img> then uses that alt instead of the slot's.

/** Data a slot can carry: the parks a tour visits (sort order), its category and route, a post's category. */
export interface StandInContext {
  parks?: { slug: string; heroImage?: string }[];
  route?: { slug: string } | null;
  /** Tour category (SAFARI, KILIMANJARO, ZANZIBAR, COMBO) or blog category ("Kilimanjaro", "Zanzibar", "Safari Tips") */
  category?: string;
}

const park = (slug: string) => `/images/parks/${slug}.svg`;
const ZANZIBAR = '/images/pages/zanzibar.svg';
const KILIMANJARO = ['/images/parks/kilimanjaro.svg', '/images/pages/kilimanjaro.svg'];
/** Photo of the Shira Plateau (fills the Lemosho tour slot). */
const SHIRA = '/images/tours/kilimanjaro-lemosho-8-day.svg';
const STONE_TOWN = '/images/tours/zanzibar-6-day-escape.svg';
const ZANZIBAR_ITEMS = ['beaches', 'stone-town', 'jozani', 'mnemba'].map((s) => `/images/pages/zanzibar-${s}.svg`);

/** Slots whose stand-ins do not depend on data. */
const FIXED: Record<string, string[]> = {
  // Kilimanjaro routes: Lemosho, Machame and the Northern Circuit cross the Shira Plateau.
  '/images/kilimanjaro/lemosho.svg': [SHIRA, ...KILIMANJARO],
  '/images/kilimanjaro/machame.svg': [SHIRA, ...KILIMANJARO],
  '/images/kilimanjaro/northern-circuit.svg': [SHIRA, ...KILIMANJARO],
  '/images/kilimanjaro/rongai.svg': KILIMANJARO,
  '/images/kilimanjaro/marangu.svg': KILIMANJARO,
  // Hubs: a photo of one of the parks the page is about.
  '/images/pages/parks.svg': [park('serengeti'), park('ngorongoro'), park('tarangire')],
  '/images/pages/northern-circuit.svg': ['serengeti', 'ngorongoro', 'tarangire', 'lake-manyara', 'arusha'].map(park),
  '/images/pages/southern-circuit.svg': ['nyerere', 'ruaha', 'mikumi', 'udzungwa'].map(park),
  // Company pages waiting for the client's own photos (team, vehicles, camps, community visits): a
  // real Tanzania landscape until then, described by its own alt text, never presented as the team or fleet.
  '/images/pages/about.svg': ['/images/pages/contact.svg'],
  '/images/pages/our-story.svg': ['/images/pages/reviews.svg'],
  '/images/pages/our-guides.svg': ['/images/pages/blog.svg'],
  '/images/pages/our-safari-vehicles.svg': ['/images/pages/travel-info.svg'],
  '/images/pages/camping-safaris.svg': [park('serengeti')],
  '/images/pages/cultural-experiences.svg': ['/images/pages/tailor-made.svg'],
  '/images/tours/serengeti-6-day-safari-2.svg': ['/images/pages/travel-info.svg'],
  // Zanzibar items.
  '/images/pages/zanzibar-stone-town.svg': [STONE_TOWN, ZANZIBAR],
  '/images/pages/zanzibar-beaches.svg': [ZANZIBAR],
  '/images/pages/zanzibar-jozani.svg': [ZANZIBAR],
  '/images/pages/zanzibar-mnemba.svg': [ZANZIBAR],
};

const BLOG_CATEGORY: Record<string, string> = {
  kilimanjaro: '/images/pages/kilimanjaro.svg',
  zanzibar: ZANZIBAR,
  'safari tips': '/images/pages/safaris.svg',
  safari: '/images/pages/safaris.svg',
};

/** Ordered stand-ins for `src` (not including `src` itself). */
export function standInsFor(src: string, ctx: StandInContext = {}): string[] {
  const out: string[] = [];
  const add = (s: string) => {
    if (s !== src && !out.includes(s)) out.push(s);
    for (const t of FIXED[s] ?? []) if (t !== src && !out.includes(t)) out.push(t);
  };
  for (const s of FIXED[src] ?? []) add(s);
  if (src.startsWith('/images/tours/')) {
    if (ctx.category === 'ZANZIBAR') [ZANZIBAR, ...ZANZIBAR_ITEMS].forEach(add);
    if (ctx.route) add(`/images/kilimanjaro/${ctx.route.slug}.svg`);
    for (const p of ctx.parks ?? []) add(park(p.slug));
    if (ctx.category === 'KILIMANJARO') KILIMANJARO.forEach(add);
    if (ctx.category === 'COMBO') [ZANZIBAR, '/images/pages/zanzibar-beaches.svg'].forEach(add);
  }
  if (src.startsWith('/images/blog/') && ctx.category) {
    const s = BLOG_CATEGORY[ctx.category.trim().toLowerCase()];
    if (s) add(s);
  }
  return out;
}

/**
 * The image to show for a slot: the slot's own photo, else the first stand-in that has a photo with
 * its own alt text, else the slot itself (its SVG placeholder). `skip` excludes photos already shown
 * nearby (e.g. the hero, when filling a gallery).
 */
export function choosePhoto(
  src: string,
  ctx: StandInContext | undefined,
  photo: (s: string) => { alt?: string } | undefined,
  skip: ReadonlySet<string> = new Set(),
): string {
  if (photo(src)) return src;
  return standInsFor(src, ctx).find((s) => !skip.has(s) && photo(s)?.alt) ?? src;
}
