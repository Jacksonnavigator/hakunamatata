// Route list for the build-time prerenderer and sitemap generator (scripts/prerender.mjs).
import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import type { Env } from '../config/env.ts';
import { getPublicRoutes } from '../seo/publicRoutes.ts';

export function seoRouter(env: Env): Router {
  const router = Router();
  router.get(
    '/routes',
    asyncHandler(async (_req, res) => {
      // Always fresh: a build must see the latest published state. Same SHOW_PRICES rule as the site.
      res.set('Cache-Control', 'no-store');
      res.json({ data: await getPublicRoutes(undefined, { showPrices: env.SHOW_PRICES }) });
    }),
  );
  return router;
}
