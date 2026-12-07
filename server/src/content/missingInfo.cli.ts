// npm run missing-info [-- --env=share|dev]: writes docs/missing-info.md (see missingInfo.ts).
// --env=share (default) reads server/.env then server/.env.share and the sharing database, like npm run
// share; --env=dev reads server/.env only. Only variable NAMES are used; values are never printed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { pages } from './pages.ts';
import { SHARE_DB_URL } from '../share/shareDb.ts';
import { missingInfoReport } from './missingInfo.ts';

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f: string) => (existsSync(f) ? (parseEnv(readFileSync(f, 'utf8')) as Record<string, string>) : {});
const mode = process.argv.find((a) => a.startsWith('--env='))?.slice(6) ?? 'share';
const env = mode === 'dev' ? read(join(serverDir, '.env')) : { ...read(join(serverDir, '.env')), ...read(join(serverDir, '.env.share')) };
if (mode !== 'dev') env.DATABASE_URL = read(join(serverDir, '.env.share')).DATABASE_URL || SHARE_DB_URL;
const setVars = new Set(Object.entries(env).filter(([, v]) => v && v.trim()).map(([k]) => k));

// The database the chosen setup uses (read-only).
process.env.DATABASE_URL = env.DATABASE_URL;
const dbFile = env.DATABASE_URL?.startsWith('file:') ? resolve(serverDir, 'prisma', env.DATABASE_URL.slice(5)) : null;
if (dbFile && !existsSync(dbFile)) {
  console.error(`[missing-info] Database not found: ${dbFile}${mode === 'share' ? ' (run npm run share:db, or pass --env=dev)' : ''}`);
  process.exit(1);
}
const { prisma } = await import('../lib/prisma.ts');
const { withClientText } = await import('../routes/pages.ts');
try {
  const resolved = [];
  for (const p of Object.values(pages)) {
    const page = await withClientText(p);
    if (page) resolved.push(page);
  }
  const report = missingInfoReport(
    {
      setVars,
      pages: resolved,
      tours: await prisma.tour.findMany({ where: { published: true }, select: { slug: true, title: true, description: true, itinerary: true }, orderBy: { sortOrder: 'asc' } }),
      parks: await prisma.park.findMany({ select: { slug: true, name: true, description: true }, orderBy: { sortOrder: 'asc' } }),
      routes: await prisma.kilimanjaroRoute.findMany({ select: { slug: true, name: true, description: true, successRateConfirmed: true }, orderBy: { sortOrder: 'asc' } }),
      posts: await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, title: true, body: true, isPlaceholder: true } }),
      legal: await prisma.page.findMany({ where: { slug: { in: ['privacy', 'terms', 'cancellation-policy'] } }, select: { slug: true, title: true, body: true } }),
      reviews: {
        verified: await prisma.testimonial.count({ where: { published: true, verified: true, isPlaceholder: false } }),
        samples: await prisma.testimonial.count({ where: { isPlaceholder: true } }),
      },
      expertConfirmed: false,
    },
    `${mode === 'dev' ? 'server/.env' : 'server/.env + server/.env.share'}; database ${dbFile ?? 'from DATABASE_URL'}`,
  );
  const out = resolve(serverDir, '..', 'docs', 'missing-info.md');
  writeFileSync(out, report);
  console.log(`[missing-info] Wrote ${out} (${report.split('\n').filter((l) => l.startsWith('- ')).length} items)`);
} finally {
  await prisma.$disconnect();
}
