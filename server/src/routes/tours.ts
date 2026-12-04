import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic, notFoundError, slug, slugParams } from '../lib/http.ts';

/** Treats `?key=` (empty) the same as an absent key. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

export const tourCategory = z.enum(['SAFARI', 'KILIMANJARO', 'ZANZIBAR', 'COMBO']);
export const tourStyle = z.enum(['BUDGET', 'MIDRANGE', 'LUXURY']);

export const tourListQuery = z
  .object({
    category: optional(tourCategory),
    style: optional(tourStyle),
    park: optional(slug),
    route: optional(slug),
    minDays: optional(z.coerce.number().int().min(1).max(60)),
    maxDays: optional(z.coerce.number().int().min(1).max(60)),
    minPrice: optional(z.coerce.number().int().min(0).max(1_000_000)),
    maxPrice: optional(z.coerce.number().int().min(0).max(1_000_000)),
    featured: optional(z.enum(['true', 'false'])),
    limit: optional(z.coerce.number().int().min(1).max(100)),
  })
  .refine((q) => q.minDays === undefined || q.maxDays === undefined || q.minDays <= q.maxDays, {
    message: 'minDays must not exceed maxDays',
    path: ['minDays'],
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice must not exceed maxPrice',
    path: ['minPrice'],
  });

export type TourListQuery = z.infer<typeof tourListQuery>;

const parkRef = { select: { slug: true, name: true }, orderBy: { sortOrder: 'asc' } } as const;

/** Public tour list fields, shared with park and route detail endpoints. */
export const tourListSelect = {
  slug: true,
  title: true,
  category: true,
  style: true,
  durationDays: true,
  summary: true,
  fromPriceUsd: true,
  priceConfirmed: true,
  highlights: true,
  heroImage: true,
  featured: true,
  isPlaceholder: true,
  parks: parkRef,
  route: { select: { slug: true, name: true } },
} satisfies Prisma.TourSelect;

export function tourWhere(q: TourListQuery): Prisma.TourWhereInput {
  const where: Prisma.TourWhereInput = { published: true };
  if (q.category) where.category = q.category;
  if (q.style) where.style = q.style;
  if (q.park) where.parks = { some: { slug: q.park } };
  if (q.route) where.route = { slug: q.route };
  if (q.minDays !== undefined || q.maxDays !== undefined) where.durationDays = { gte: q.minDays, lte: q.maxDays };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) where.fromPriceUsd = { gte: q.minPrice, lte: q.maxPrice };
  if (q.featured) where.featured = q.featured === 'true';
  return where;
}

export const toursRouter = Router();

toursRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = tourListQuery.parse(req.query);
    const tours = await prisma.tour.findMany({
      where: tourWhere(q),
      select: tourListSelect,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: q.limit,
    });
    cachePublic(res);
    res.json({ data: tours, meta: { count: tours.length } });
  }),
);

toursRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug: tourSlug } = slugParams.parse(req.params);
    const tour = await prisma.tour.findFirst({
      where: { slug: tourSlug, published: true },
      omit: { id: true, routeId: true, published: true, sortOrder: true },
      include: {
        parks: { select: { slug: true, name: true, summary: true, heroImage: true }, orderBy: { sortOrder: 'asc' } },
        route: { select: { slug: true, name: true } },
      },
    });
    if (!tour) throw notFoundError('Tour');
    cachePublic(res);
    res.json({ data: tour });
  }),
);
