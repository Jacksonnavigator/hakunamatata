// Route list for the build-time prerenderer and sitemap generator (scripts/prerender.mjs).
import { Router } from 'express';
import { asyncHandler } from '../lib/http.ts';
import { getPublicRoutes } from '../seo/publicRoutes.ts';

export const seoRouter = Router();

seoRouter.get(
  '/routes',
  asyncHandler(async (_req, res) => {
    // Always fresh: a build must see the latest published state.
    res.set('Cache-Control', 'no-store');
    res.json({ data: await getPublicRoutes() });
  }),
);
