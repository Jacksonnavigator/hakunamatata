import { Router } from 'express';
import { z } from 'zod';
import type { Env } from '../config/env.ts';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic } from '../lib/http.ts';

export const testimonialQuery = z.object({
  limit: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(1).max(50).optional()),
});

/**
 * Which reviews the public site shows. One flag, SHOW_SAMPLE_REVIEWS (default off in production), controls
 * placeholder reviews. With draft labels off (share mode, production) only verified, real reviews show.
 */
export function publicReviewFilter(env: Env) {
  if (!env.SHOW_DRAFT_LABELS) return { published: true, isPlaceholder: false, verified: true };
  return { published: true, ...(env.SHOW_SAMPLE_REVIEWS ? {} : { isPlaceholder: false }) };
}

export function testimonialsRouter(env: Env): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const q = testimonialQuery.parse(req.query);
      const testimonials = await prisma.testimonial.findMany({
        where: publicReviewFilter(env),
        // isPlaceholder is returned so the client labels sample reviews; they must never pass as genuine.
        // verified marks real, checked reviews: only those get Review structured data.
        select: {
          id: true, name: true, country: true, rating: true, quote: true, tripName: true,
          travelDate: true, isPlaceholder: true, verified: true,
        },
        orderBy: { createdAt: 'desc' },
        take: q.limit,
      });
      cachePublic(res);
      res.json({ data: testimonials, meta: { count: testimonials.length, showingSamples: env.SHOW_SAMPLE_REVIEWS } });
    }),
  );

  return router;
}
