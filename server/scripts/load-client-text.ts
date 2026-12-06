// Loads the client's own page texts (content/client/*.md) into the Page table of an existing database,
// without touching anything else (a full re-seed would reset tours and blog posts).
// Creates missing pages only; a page already in the database (possibly edited in the admin) is left as it is.
//   node --env-file-if-exists=.env scripts/load-client-text.ts
import { PrismaClient } from '@prisma/client';
import { loadClientPages } from '../src/content/clientText.ts';

const prisma = new PrismaClient();
let created = 0;
let kept = 0;
for (const p of loadClientPages()) {
  const existing = await prisma.page.findUnique({ where: { slug: p.slug }, select: { id: true } });
  if (existing) {
    kept++;
    continue;
  }
  await prisma.page.create({ data: { ...p, published: true, isPlaceholder: false } });
  created++;
}
console.log(`[client-text] pages created: ${created}, already present (kept): ${kept}`);
await prisma.$disconnect();
