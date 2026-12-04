import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { tourListSelect } from './tours.ts';

// No filters yet; strict so typos surface as 400 instead of being silently ignored.
export const routeListQuery = z.strictObject({});

const listSelect = {
  slug: true,
  name: true,
  minDays: true,
  maxDays: true,
  successRate: true,
  difficulty: true,
  summary: true,
  heroImage: true,
  isPlaceholder: true,
} as const;

export const kilimanjaroRouter = Router();

kilimanjaroRouter.get(
  '/routes',
  asyncHandler(async (req, res) => {
    routeListQuery.parse(req.query);
    const routes = await prisma.kilimanjaroRoute.findMany({ select: listSelect, orderBy: { sortOrder: 'asc' } });
    cachePublic(res);
    res.json({ data: routes, meta: { count: routes.length } });
  }),
);

kilimanjaroRouter.get(
  '/routes/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = slugParams.parse(req.params);
    const route = await prisma.kilimanjaroRoute.findUnique({
      where: { slug },
      omit: { id: true, sortOrder: true },
      include: {
        tours: { where: { published: true }, select: tourListSelect, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!route) throw notFoundError('Route');
    cachePublic(res);
    res.json({ data: route });
  }),
);
