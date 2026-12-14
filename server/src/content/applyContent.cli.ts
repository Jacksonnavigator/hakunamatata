// npm run content:apply -- --env=dev|share [--dry-run] [--backup=<dir>]
// Writes the draft long-form copy (prisma/seed-data/longform.ts) into an existing database WITHOUT
// seeding: only tour, route and park text fields that still hold the seed's stand-in text (or an empty
// route itinerary) are replaced. Anything edited in the admin is left alone. Users, passwords, enquiries,
// bookings and every other table are not touched. --env is required; nothing runs against a database
// by default. --backup copies the database file to <dir> first. Values from .env files are never printed.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { SHARE_DB_URL } from '../share/shareDb.ts';
import { STAND_IN, hasStandInDays, parkCopy, routeCopy, tourCopy, withTourDays } from '../../prisma/seed-data/longform.ts';
import { kilimanjaroRouteArticle } from '../../prisma/seed-data/kilimanjaroArticle.ts';
import { tourExtras } from '../../prisma/seed-data/tourExtras.ts';
import { defaultExclusions, defaultFaqs, defaultInclusions, tours } from '../../prisma/seed-data/tours.ts';

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f: string) => (existsSync(f) ? (parseEnv(readFileSync(f, 'utf8')) as Record<string, string>) : {});
const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const mode = arg('env');
const dryRun = process.argv.includes('--dry-run');
if (mode !== 'dev' && mode !== 'share') {
  console.error('[content:apply] Choose the database: --env=dev (server/.env) or --env=share (the sharing database).');
  process.exit(1);
}
const url = mode === 'dev' ? read(join(serverDir, '.env')).DATABASE_URL : read(join(serverDir, '.env.share')).DATABASE_URL || SHARE_DB_URL;
const dbFile = url?.startsWith('file:') ? resolve(serverDir, 'prisma', url.slice(5)) : null;
if (!dbFile || !existsSync(dbFile)) {
  console.error(`[content:apply] Database not found: ${dbFile ?? '(DATABASE_URL is not a file: URL)'}`);
  process.exit(1);
}
const backupDir = arg('backup');
if (backupDir && !dryRun) {
  const to = join(resolve(backupDir), `${basename(dbFile)}.before-content-${Date.now()}`);
  copyFileSync(dbFile, to);
  console.log(`[content:apply] Backup: ${to}`);
}
process.env.DATABASE_URL = url;
const { prisma } = await import('../lib/prisma.ts');

const changes: string[] = [];
const skipped: string[] = [];
const isStandIn = (s: string) => STAND_IN.test(s);
try {
  const post = await prisma.blogPost.findUnique({ where: { slug: 'choosing-your-kilimanjaro-route' }, select: { body: true } });
  if (post?.body === '[Placeholder article] Content to be written or approved by the client.\n\n## Outline\n\nAcclimatisation, scenery, crowds and budget.') {
    changes.push('blog choosing-your-kilimanjaro-route: body');
    if (!dryRun) await prisma.blogPost.update({ where: { slug: 'choosing-your-kilimanjaro-route' }, data: { body: kilimanjaroRouteArticle, isPlaceholder: false } });
  }
  for (const [slug, copy] of Object.entries(tourCopy)) {
    const t = await prisma.tour.findUnique({ where: { slug }, select: { description: true, itinerary: true } });
    if (!t) { skipped.push(`tour ${slug}: not in this database`); continue; }
    const data: { description?: string; itinerary?: object[] } = {};
    if (isStandIn(t.description)) data.description = copy.description;
    else skipped.push(`tour ${slug}: description already edited, kept`);
    const days = t.itinerary as { day: number; title: string; description: string }[];
    if (hasStandInDays(days)) {
      const next = withTourDays(slug, days);
      if (next === days) skipped.push(`tour ${slug}: itinerary has ${days.length} days, draft has ${copy.days.length}; kept`);
      else data.itinerary = next as object[];
    }
    if (Object.keys(data).length) {
      changes.push(`tour ${slug}: ${Object.keys(data).join(', ')}`);
      if (!dryRun) await prisma.tour.update({ where: { slug }, data });
    }
  }
  // Trip-specific highlights and FAQs: only where the trip still has the seed's own highlights and the
  // shared default FAQs (anything edited in the admin is kept).
  for (const [slug, extra] of Object.entries(tourExtras)) {
    const t = await prisma.tour.findUnique({ where: { slug }, select: { highlights: true, faqs: true, inclusions: true, exclusions: true } });
    if (!t) continue;
    const seedHighlights = tours.find((s) => s.slug === slug)?.highlights;
    const data: { highlights?: string[]; faqs?: object[]; inclusions?: string[]; exclusions?: string[] } = {};
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    if (extra.inclusions && !same(t.inclusions, extra.inclusions)) {
      if (same(t.inclusions, defaultInclusions)) data.inclusions = extra.inclusions;
      else skipped.push(`tour ${slug}: inclusions already edited, kept`);
    }
    if (extra.exclusions && !same(t.exclusions, extra.exclusions)) {
      if (same(t.exclusions, defaultExclusions)) data.exclusions = extra.exclusions;
      else skipped.push(`tour ${slug}: exclusions already edited, kept`);
    }
    if (seedHighlights && same(t.highlights, seedHighlights)) data.highlights = extra.highlights;
    else if (!same(t.highlights, extra.highlights)) skipped.push(`tour ${slug}: highlights already edited, kept`);
    const wantFaqs = [...(extra.baseFaqs ?? defaultFaqs), ...extra.faqs];
    if (!same(t.faqs, wantFaqs)) {
      // Replace only the seed's own FAQ lists: the shared defaults alone, or the defaults plus this trip's.
      if (same(t.faqs, defaultFaqs) || same(t.faqs, [...defaultFaqs, ...extra.faqs])) data.faqs = wantFaqs;
      else skipped.push(`tour ${slug}: FAQs already edited, kept`);
    }
    if (Object.keys(data).length) {
      changes.push(`tour ${slug}: ${Object.keys(data).join(', ')}`);
      if (!dryRun) await prisma.tour.update({ where: { slug }, data });
    }
  }
  for (const [slug, copy] of Object.entries(routeCopy)) {
    const r = await prisma.kilimanjaroRoute.findUnique({ where: { slug }, select: { description: true, itinerary: true } });
    if (!r) { skipped.push(`route ${slug}: not in this database`); continue; }
    const data: { description?: string; itinerary?: object[] } = {};
    if (isStandIn(r.description)) data.description = copy.description;
    else skipped.push(`route ${slug}: description already edited, kept`);
    if (Array.isArray(r.itinerary) && r.itinerary.length === 0) data.itinerary = copy.itinerary as object[];
    if (Object.keys(data).length) {
      changes.push(`route ${slug}: ${Object.keys(data).join(', ')}`);
      if (!dryRun) await prisma.kilimanjaroRoute.update({ where: { slug }, data });
    }
  }
  for (const [slug, description] of Object.entries(parkCopy)) {
    const p = await prisma.park.findUnique({ where: { slug }, select: { description: true } });
    if (!p) { skipped.push(`park ${slug}: not in this database`); continue; }
    if (!isStandIn(p.description)) { skipped.push(`park ${slug}: description already edited, kept`); continue; }
    changes.push(`park ${slug}: description`);
    if (!dryRun) await prisma.park.update({ where: { slug }, data: { description } });
  }
} finally {
  await prisma.$disconnect();
}
console.log(`[content:apply] ${dryRun ? 'Dry run, nothing written. Would update' : 'Updated'} ${changes.length} records in ${dbFile}`);
for (const c of changes) console.log(`  ${c}`);
if (skipped.length) {
  console.log(`[content:apply] Left unchanged (${skipped.length}):`);
  for (const s of skipped) console.log(`  ${s}`);
}
