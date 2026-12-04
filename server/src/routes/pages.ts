import { Router } from 'express';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { pages } from '../content/pages.ts';

export const pagesRouter = Router();

pagesRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = slugParams.parse(req.params);
    const page = Object.hasOwn(pages, slug) ? pages[slug] : undefined;
    if (!page) throw notFoundError('Page');
    cachePublic(res);
    res.json({ data: page });
  }),
);
