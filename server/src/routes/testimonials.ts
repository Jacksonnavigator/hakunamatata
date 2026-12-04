import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic } from '../lib/http.ts';

export const testimonialQuery = z.object({
  limit: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(1).max(50).optional()),
});

export const testimonialsRouter = Router();

testimonialsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = testimonialQuery.parse(req.query);
    const testimonials = await prisma.testimonial.findMany({
      where: { published: true },
      // isPlaceholder is returned so the client can label sample reviews; they must never pass as genuine.
      select: { id: true, name: true, country: true, rating: true, quote: true, tripName: true, travelDate: true, isPlaceholder: true },
      orderBy: { createdAt: 'desc' },
      take: q.limit,
    });
    cachePublic(res);
    res.json({ data: testimonials, meta: { count: testimonials.length } });
  }),
);
