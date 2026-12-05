import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic, notFoundError, slugParams } from '../lib/http.ts';
import { readingMinutes } from '../shared/richText.ts';

const blankToUndef = (v: unknown) => (v === '' ? undefined : v);

export const BLOG_PAGE_SIZE = 9;

export const blogQuery = z.object({
  category: z.preprocess(blankToUndef, z.string().trim().min(1).max(60).optional()),
  page: z.preprocess(blankToUndef, z.coerce.number().int().min(1).max(1000).default(1)),
});

const listSelect = {
  slug: true,
  title: true,
  excerpt: true,
  category: true,
  coverImage: true,
  author: true,
  publishedAt: true,
  isPlaceholder: true,
  body: true,
} satisfies Prisma.BlogPostSelect;

type ListRow = Prisma.BlogPostGetPayload<{ select: typeof listSelect }>;
const summary = ({ body, ...p }: ListRow) => ({ ...p, readingMinutes: readingMinutes(body) });

/** Only published posts dated today or earlier are public. */
const publicWhere = (): Prisma.BlogPostWhereInput => ({ published: true, publishedAt: { lte: new Date() } });

export const blogRouter = Router();

blogRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = blogQuery.parse(req.query);
    const where = { ...publicWhere(), ...(q.category ? { category: q.category } : {}) };
    const [total, rows, categories] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        select: listSelect,
        orderBy: [{ publishedAt: 'desc' }, { title: 'asc' }],
        skip: (q.page - 1) * BLOG_PAGE_SIZE,
        take: BLOG_PAGE_SIZE,
      }),
      prisma.blogPost.groupBy({ by: ['category'], where: publicWhere(), _count: { _all: true }, orderBy: { category: 'asc' } }),
    ]);
    cachePublic(res);
    res.json({
      data: rows.map(summary),
      meta: {
        count: rows.length,
        total,
        page: q.page,
        pageSize: BLOG_PAGE_SIZE,
        pages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)),
        categories: categories.map((c) => ({ name: c.category, count: c._count._all })),
      },
    });
  }),
);

blogRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = slugParams.parse(req.params);
    const post = await prisma.blogPost.findFirst({
      where: { slug, ...publicWhere() },
      select: { ...listSelect, updatedAt: true },
    });
    if (!post) throw notFoundError('Post');

    // Related: same category first, then the most recent others.
    const sameCategory = await prisma.blogPost.findMany({
      where: { ...publicWhere(), category: post.category, slug: { not: slug } },
      select: listSelect,
      orderBy: { publishedAt: 'desc' },
      take: 3,
    });
    const others =
      sameCategory.length < 3
        ? await prisma.blogPost.findMany({
            where: { ...publicWhere(), category: { not: post.category }, slug: { not: slug } },
            select: listSelect,
            orderBy: { publishedAt: 'desc' },
            take: 3 - sameCategory.length,
          })
        : [];

    cachePublic(res);
    res.json({
      data: { ...post, readingMinutes: readingMinutes(post.body), related: [...sameCategory, ...others].map(summary) },
    });
  }),
);
