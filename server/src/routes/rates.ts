import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic } from '../lib/http.ts';
import { tourCategory } from './tours.ts';

export const rateQuery = z.object({
  category: z.preprocess((v) => (v === '' ? undefined : v), tourCategory.optional()),
});

const STYLE_ORDER = { BUDGET: 0, MIDRANGE: 1, LUXURY: 2 } as const;
const LEVEL_ORDER = { LOW: 0, HIGH: 1, PEAK: 2 } as const;
const CATEGORY_ORDER = { SAFARI: 0, KILIMANJARO: 1, ZANZIBAR: 2, COMBO: 3 } as const;

export const ratesRouter = Router();

ratesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = rateQuery.parse(req.query);
    const rows = await prisma.rateSeason.findMany({
      where: q.category ? { category: q.category } : {},
      select: {
        category: true,
        style: true,
        level: true,
        label: true,
        months: true,
        pricePerPersonDayUsd: true,
        notes: true,
        confirmed: true,
      },
    });
    rows.sort(
      (a, b) =>
        CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] ||
        STYLE_ORDER[a.style] - STYLE_ORDER[b.style] ||
        LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level],
    );
    cachePublic(res);
    res.json({ data: rows, meta: { count: rows.length, allConfirmed: rows.every((r) => r.confirmed) } });
  }),
);
