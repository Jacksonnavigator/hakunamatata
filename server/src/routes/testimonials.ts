import { Router } from 'express';
import { z } from 'zod';
import type { Env } from '../config/env.ts';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic } from '../lib/http.ts';

export const testimonialQuery = z.object({
  limit: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(1).max(50).optional()),
});

export function testimonialsRouter(env: Env): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const q = testimonialQuery.parse(req.query);
      const testimonials = await prisma.testimonial.findMany({
        // One flag, SHOW_SAMPLE_REVIEWS (default off in production), controls placeholder reviews.
        where: { published: true, ...(env.SHOW_SAMPLE_REVIEWS ? {} : { isPlaceholder: false }) },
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
