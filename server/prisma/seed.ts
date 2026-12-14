// Idempotent seed: safe to run repeatedly. Upserts by unique keys.
// Admin password is read from ADMIN_PASSWORD; nothing secret is stored here.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { parks } from './seed-data/parks.ts';
import { defaultExclusions, defaultFaqs, defaultInclusions, defaultPackingList, routes, tours } from './seed-data/tours.ts';
import { tourExtras } from './seed-data/tourExtras.ts';
import { blogPosts, legalPages, rates, testimonials } from './seed-data/misc.ts';
import { loadClientPages } from '../src/content/clientText.ts';
import { parkCopy, routeCopy, tourCopy, withTourDays } from './seed-data/longform.ts';

const prisma = new PrismaClient();
const PLACEHOLDER_COPY = 'Full description to be supplied by Hakuna Matata Tanzania.'; // TODO: confirm with client

// Only parks the official World Heritage List names (whc.unesco.org/en/statesparties/tz, checked 2026-12-05).
// Nyerere stays false: the listing is "Selous Game Reserve" and its coverage of Nyerere is unconfirmed (CONTENT_TODO.md).
const UNESCO_SLUGS = new Set(['serengeti', 'ngorongoro', 'kilimanjaro']);

async function seedParks() {
  for (const [i, p] of parks.entries()) {
    const data = {
      name: p.name, circuit: p.circuit, type: p.type, summary: p.summary,
      description: parkCopy[p.slug] ?? `${p.summary}\n\n${PLACEHOLDER_COPY}`,
      wildlife: p.wildlife, bestMonths: p.bestMonths, activities: p.activities,
      heroImage: `/images/parks/${p.slug}.svg`, sortOrder: i, isPlaceholder: true,
      // Client to confirm (CONTENT_TODO.md).
      unescoSite: UNESCO_SLUGS.has(p.slug),
    };
    await prisma.park.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
}

async function seedRoutes() {
  for (const [i, r] of routes.entries()) {
    const data = {
      name: r.name, minDays: r.minDays, maxDays: r.maxDays, successRate: r.successRate, difficulty: r.difficulty,
      summary: r.summary, description: routeCopy[r.slug]?.description ?? `${r.summary}\n\n${PLACEHOLDER_COPY}`,
      itinerary: (routeCopy[r.slug]?.itinerary ?? []) as object[], packingList: defaultPackingList,
      heroImage: `/images/kilimanjaro/${r.slug}.svg`, sortOrder: i, isPlaceholder: true,
    };
    await prisma.kilimanjaroRoute.upsert({ where: { slug: r.slug }, update: data, create: { slug: r.slug, ...data } });
  }
}

async function seedTours() {
  for (const [i, t] of tours.entries()) {
    const route = t.routeSlug ? await prisma.kilimanjaroRoute.findUnique({ where: { slug: t.routeSlug } }) : null;
    const data = {
      title: t.title, category: t.category, style: t.style, durationDays: t.durationDays,
      summary: t.summary, description: tourCopy[t.slug]?.description ?? `${t.summary}\n\n${PLACEHOLDER_COPY}`,
      fromPriceUsd: t.fromPriceUsd, priceConfirmed: t.priceConfirmed,
      highlights: tourExtras[t.slug]?.highlights ?? t.highlights, itinerary: withTourDays(t.slug, t.itinerary) as object[],
      inclusions: tourExtras[t.slug]?.inclusions ?? defaultInclusions, exclusions: tourExtras[t.slug]?.exclusions ?? defaultExclusions, faqs: [...(tourExtras[t.slug]?.baseFaqs ?? defaultFaqs),...(tourExtras[t.slug]?.faqs ?? [])],
      gallery: [1, 2, 3].map((n) => ({ src: `/images/tours/${t.slug}-${n}.svg`, alt: `${t.title} photo ${n}` })),
      heroImage: `/images/tours/${t.slug}.svg`, featured: t.featured, published: true,
      isPlaceholder: true, sortOrder: i, routeId: route?.id ?? null,
    };
    const parksConnect = t.parkSlugs.map((slug) => ({ slug }));
    await prisma.tour.upsert({
      where: { slug: t.slug },
      update: { ...data, parks: { set: parksConnect } },
      create: { slug: t.slug, ...data, parks: { connect: parksConnect } },
    });
  }
}

async function seedRates() {
  for (const r of rates) {
    const data = { label: r.label, months: r.months, pricePerPersonDayUsd: r.pricePerPersonDayUsd, confirmed: false };
    await prisma.rateSeason.upsert({
      where: { category_style_level: { category: r.category, style: r.style, level: r.level } },
      update: data,
      create: { category: r.category, style: r.style, level: r.level, ...data },
    });
  }
}

async function seedContent() {
  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({ data: testimonials.map((t) => ({ ...t, isPlaceholder: true })) });
  }
  for (const b of blogPosts) {
    const data = { ...b, coverImage: `/images/blog/${b.slug}.svg`, author: 'Hakuna Matata Tanzania', isPlaceholder: b.slug !== 'choosing-your-kilimanjaro-route' };
    await prisma.blogPost.upsert({ where: { slug: b.slug }, update: data, create: data });
  }
}

/** Legal pages are created once; later edits are never overwritten by re-seeding. */
async function seedPages() {
  for (const p of legalPages) {
    await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, published: true, isPlaceholder: true } });
  }
  // The client's own texts (content/client/*.md), word for word. Created once: edits made in the
  // admin are never overwritten by re-seeding.
  for (const p of loadClientPages()) {
    await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, published: true, isPlaceholder: false } });
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('[seed] ADMIN_EMAIL / ADMIN_PASSWORD not set: skipping admin user.');
    return;
  }
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  // Low cost only where BCRYPT_COST says so (the test suite); 12 otherwise.
  const cost = Math.min(15, Math.max(4, Number(process.env.BCRYPT_COST) || 12));
  const passwordHash = await bcrypt.hash(password, cost);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, name: 'Administrator', passwordHash },
  });
}

async function main() {
  await seedParks();
  await seedRoutes();
  await seedTours();
  await seedRates();
  await seedContent();
  await seedPages();
  await seedAdmin();
  const counts = {
    parks: await prisma.park.count(), routes: await prisma.kilimanjaroRoute.count(), tours: await prisma.tour.count(),
    rates: await prisma.rateSeason.count(), testimonials: await prisma.testimonial.count(),
    blogPosts: await prisma.blogPost.count(), pages: await prisma.page.count(), admins: await prisma.adminUser.count(),
  };
  console.log('[seed] done', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
