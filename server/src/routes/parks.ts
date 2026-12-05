import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { tourListSelect } from './tours.ts';

export const parkListQuery = z.object({
  circuit: z.preprocess((v) => (v === '' ? undefined : v), z.enum(['NORTHERN', 'SOUTHERN', 'WESTERN', 'COASTAL']).optional()),
});

const listSelect = {
  slug: true,
  name: true,
  circuit: true,
  type: true,
  summary: true,
  bestMonths: true,
  heroImage: true,
  isPlaceholder: true,
  unescoSite: true,
} as const;

export const parksRouter = Router();

parksRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = parkListQuery.parse(req.query);
    const parks = await prisma.park.findMany({
      where: q.circuit ? { circuit: q.circuit } : {},
      select: listSelect,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    cachePublic(res);
    res.json({ data: parks, meta: { count: parks.length } });
  }),
);

parksRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = slugParams.parse(req.params);
    const park = await prisma.park.findUnique({
      where: { slug },
      omit: { id: true, sortOrder: true },
      include: {
        tours: { where: { published: true }, select: tourListSelect, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!park) throw notFoundError('Park');
    cachePublic(res);
    res.json({ data: park });
  }),
);
