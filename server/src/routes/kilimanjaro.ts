import { Router } from 'express';
import { z } from 'zod';
import type { Env } from '../config/env.ts';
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
  successRateConfirmed: true,
  difficulty: true,
  summary: true,
  heroImage: true,
  isPlaceholder: true,
} as const;

/**
 * Unconfirmed success rates are placeholders. The same single flag as the sample reviews
 * (SHOW_SAMPLE_REVIEWS, off in production) decides whether they are sent at all; when it is off,
 * an unconfirmed rate is returned as null and the site hides it.
 */
export function gateSuccessRate<T extends { successRate: number; successRateConfirmed: boolean }>(r: T, showSamples: boolean) {
  return { ...r, successRate: r.successRateConfirmed || showSamples ? r.successRate : null };
}

export function kilimanjaroRouter(env: Env): Router {
  const router = Router();

  router.get(
    '/routes',
    asyncHandler(async (req, res) => {
      routeListQuery.parse(req.query);
      const routes = await prisma.kilimanjaroRoute.findMany({ select: listSelect, orderBy: { sortOrder: 'asc' } });
      cachePublic(res);
      res.json({
        data: routes.map((r) => gateSuccessRate(r, env.SHOW_SAMPLE_REVIEWS)),
        meta: { count: routes.length, showingSamples: env.SHOW_SAMPLE_REVIEWS },
      });
    }),
  );

  router.get(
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
      res.json({ data: gateSuccessRate(route, env.SHOW_SAMPLE_REVIEWS) });
    }),
  );

  return router;
}
