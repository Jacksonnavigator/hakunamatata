import { Router } from 'express';
import type { Env } from '../config/env.ts';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { prisma } from '../lib/prisma.ts';
import { pages, type PageContent } from '../content/pages.ts';
import { CLIENT_TEXT_SLUGS } from '../content/clientText.ts';
import { HIDDEN_IN_QUOTE_MODE, quoteModePage } from '../content/quoteMode.ts';

/**
 * Pages with the client's own text (About, Our Story, Responsible Tourism, Cultural Experiences,
 * Camping Safaris) take their title, meta description and body from the Page table, where the
 * admin edits them; the layout data (hero image, eyebrow, team placeholders) stays in content/.
 */
export async function withClientText(page: PageContent): Promise<PageContent | null> {
  if (!CLIENT_TEXT_SLUGS.has(page.slug)) return page;
  const row = await prisma.page.findUnique({ where: { slug: page.slug }, select: { title: true, metaDescription: true, body: true, published: true } });
  if (!row) return page; // not loaded yet: the placeholder copy
  if (!row.published) return null;
  return { ...page, title: row.title, metaDescription: row.metaDescription, intro: '', body: row.body, sections: [], isPlaceholder: false };
}

export function pagesRouter(env: Env): Router {
  const router = Router();
  router.get(
    '/:slug',
    asyncHandler(async (req, res) => {
      const { slug } = slugParams.parse(req.params);
      const base = Object.hasOwn(pages, slug) ? pages[slug] : undefined;
      if (!base || (!env.SHOW_PRICES && HIDDEN_IN_QUOTE_MODE.has(slug))) throw notFoundError('Page');
      const page = await withClientText(base);
      if (!page) throw notFoundError('Page');
      cachePublic(res);
      res.json({ data: env.SHOW_PRICES ? page : quoteModePage(page) });
    }),
  );
  return router;
}
