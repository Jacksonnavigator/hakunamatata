import { Router } from 'express';
import type { Env } from '../config/env.ts';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { pages } from '../content/pages.ts';
import { HIDDEN_IN_QUOTE_MODE, quoteModePage } from '../content/quoteMode.ts';

export function pagesRouter(env: Env): Router {
  const router = Router();
  router.get(
    '/:slug',
    asyncHandler(async (req, res) => {
      const { slug } = slugParams.parse(req.params);
      const page = Object.hasOwn(pages, slug) ? pages[slug] : undefined;
      if (!page || (!env.SHOW_PRICES && HIDDEN_IN_QUOTE_MODE.has(slug))) throw notFoundError('Page');
      cachePublic(res);
      res.json({ data: env.SHOW_PRICES ? page : quoteModePage(page) });
    }),
  );
  return router;
}
