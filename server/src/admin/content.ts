// Admin CRUD for tours, parks, Kilimanjaro routes, rates, blog posts and testimonials, and editing of text pages.
// Each resource is validated with the shared schema (server/src/shared/admin.ts).
// Public endpoints read straight from the database, so changes show on the site immediately.
import { Router } from 'express';
import type { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import {
  blogPostSchema,
  pageSchema,
  parkSchema,
  rateSchema,
  routeSchema,
  testimonialSchema,
  tourSchema,
} from '../shared/admin.ts';
import { idParams } from './leads.ts';

/** 400 with a field error, in the same shape as Zod validation failures. */
export class FieldError extends HttpError {
  readonly field: string;
  constructor(field: string, message: string) {
    super(400, message);
    this.field = field;
  }
}

interface Resource<S extends z.ZodType> {
  schema: S;
  list(): Promise<unknown[]>;
  get(id: string): Promise<unknown | null>;
  create(data: z.output<S>): Promise<{ id: string }>;
  update(id: string, data: z.output<S>): Promise<unknown>;
  remove(id: string): Promise<void>;
}

const day = (s: string) => new Date(`${s}T00:00:00Z`);
const blankToNull = (s: string | undefined) => (s && s.trim() ? s.trim() : null);

// ---------- tours ----------
type TourInput = z.output<typeof tourSchema>;

async function tourRelations(t: TourInput) {
  const slugs = [...new Set(t.parkSlugs)];
  const parks = await prisma.park.findMany({ where: { slug: { in: slugs } }, select: { slug: true } });
  if (parks.length !== slugs.length) {
    const missing = slugs.filter((s) => !parks.some((p) => p.slug === s));
    throw new FieldError('parkSlugs', `Unknown park: ${missing.join(', ')}`);
  }
  let routeId: string | null = null;
  if (t.routeSlug) {
    const route = await prisma.kilimanjaroRoute.findUnique({ where: { slug: t.routeSlug }, select: { id: true } });
    if (!route) throw new FieldError('routeSlug', `Unknown route: ${t.routeSlug}`);
    routeId = route.id;
  }
  return { parkRefs: slugs.map((slug) => ({ slug })), routeId };
}

function tourData(t: TourInput) {
  const rest: Omit<TourInput, 'parkSlugs' | 'routeSlug'> & Partial<Pick<TourInput, 'parkSlugs' | 'routeSlug'>> = { ...t };
  delete rest.parkSlugs;
  delete rest.routeSlug;
  return { ...(rest as Omit<TourInput, 'parkSlugs' | 'routeSlug'>), isPlaceholder: false };
}

const tourView = (t: Prisma.TourGetPayload<{ include: { parks: { select: { slug: true } }; route: { select: { slug: true } }; _count: { select: { bookings: true } } } }>) => {
  const { parks, route, _count, ...rest } = t;
  return { ...rest, parkSlugs: parks.map((p) => p.slug), routeSlug: route?.slug ?? '', bookingCount: _count.bookings };
};

const tourInclude = {
  parks: { select: { slug: true }, orderBy: { sortOrder: 'asc' } },
  route: { select: { slug: true } },
  _count: { select: { bookings: true } },
} as const;

const tours: Resource<typeof tourSchema> = {
  schema: tourSchema,
  async list() {
    const rows = await prisma.tour.findMany({ include: tourInclude, orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }] });
    return rows.map(tourView);
  },
  async get(id) {
    const t = await prisma.tour.findUnique({ where: { id }, include: tourInclude });
    return t && tourView(t);
  },
  async create(t) {
    const { parkRefs, routeId } = await tourRelations(t);
    return prisma.tour.create({ data: { ...tourData(t), routeId, parks: { connect: parkRefs } }, select: { id: true } });
  },
  async update(id, t) {
    const { parkRefs, routeId } = await tourRelations(t);
    return prisma.tour.update({ where: { id }, data: { ...tourData(t), routeId, parks: { set: parkRefs } }, select: { id: true } });
  },
  async remove(id) {
    const bookings = await prisma.booking.count({ where: { tourId: id } });
    if (bookings > 0) {
      throw new HttpError(
        409,
        `This tour has ${bookings} booking${bookings === 1 ? '' : 's'} and cannot be deleted. Unpublish it instead to hide it from the website.`,
      );
    }
    await prisma.tour.delete({ where: { id } });
  },
};

// ---------- parks ----------
const parks: Resource<typeof parkSchema> = {
  schema: parkSchema,
  list: () => prisma.park.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { _count: { select: { tours: true } } } }),
  get: (id) => prisma.park.findUnique({ where: { id } }),
  create: (p) => prisma.park.create({ data: p, select: { id: true } }),
  update: (id, p) => prisma.park.update({ where: { id }, data: p, select: { id: true } }),
  async remove(id) {
    await prisma.park.delete({ where: { id } });
  },
};

// ---------- Kilimanjaro routes ----------
const routes: Resource<typeof routeSchema> = {
  schema: routeSchema,
  list: () => prisma.kilimanjaroRoute.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { tours: true } } } }),
  get: (id) => prisma.kilimanjaroRoute.findUnique({ where: { id } }),
  create: (r) => prisma.kilimanjaroRoute.create({ data: r, select: { id: true } }),
  update: (id, r) => prisma.kilimanjaroRoute.update({ where: { id }, data: r, select: { id: true } }),
  async remove(id) {
    await prisma.kilimanjaroRoute.delete({ where: { id } });
  },
};

// ---------- rates ----------
const rateData = (r: z.output<typeof rateSchema>) => ({ ...r, notes: blankToNull(r.notes) });
const rates: Resource<typeof rateSchema> = {
  schema: rateSchema,
  async list() {
    const order = { SAFARI: 0, KILIMANJARO: 1, ZANZIBAR: 2, COMBO: 3, BUDGET: 0, MIDRANGE: 1, LUXURY: 2, LOW: 0, HIGH: 1, PEAK: 2 } as const;
    const rows = await prisma.rateSeason.findMany();
    return rows.sort((a, b) => order[a.category] - order[b.category] || order[a.style] - order[b.style] || order[a.level] - order[b.level]);
  },
  get: (id) => prisma.rateSeason.findUnique({ where: { id } }),
  create: (r) => prisma.rateSeason.create({ data: rateData(r), select: { id: true } }),
  update: (id, r) => prisma.rateSeason.update({ where: { id }, data: rateData(r), select: { id: true } }),
  async remove(id) {
    await prisma.rateSeason.delete({ where: { id } });
  },
};

// ---------- blog posts ----------
const postData = (p: z.output<typeof blogPostSchema>) => ({ ...p, publishedAt: day(p.publishedAt), isPlaceholder: false });
const posts: Resource<typeof blogPostSchema> = {
  schema: blogPostSchema,
  list: () =>
    prisma.blogPost.findMany({
      select: { id: true, slug: true, title: true, category: true, published: true, publishedAt: true, isPlaceholder: true },
      orderBy: { publishedAt: 'desc' },
    }),
  get: (id) => prisma.blogPost.findUnique({ where: { id } }),
  create: (p) => prisma.blogPost.create({ data: postData(p), select: { id: true } }),
  update: (id, p) => prisma.blogPost.update({ where: { id }, data: postData(p), select: { id: true } }),
  async remove(id) {
    await prisma.blogPost.delete({ where: { id } });
  },
};

// ---------- testimonials ----------
const testimonialData = (t: z.output<typeof testimonialSchema>) => ({
  ...t,
  country: blankToNull(t.country),
  tripName: blankToNull(t.tripName),
  travelDate: t.travelDate ? day(t.travelDate) : null,
});
const testimonials: Resource<typeof testimonialSchema> = {
  schema: testimonialSchema,
  list: () => prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } }),
  get: (id) => prisma.testimonial.findUnique({ where: { id } }),
  create: (t) => prisma.testimonial.create({ data: testimonialData(t), select: { id: true } }),
  update: (id, t) => prisma.testimonial.update({ where: { id }, data: testimonialData(t), select: { id: true } }),
  async remove(id) {
    await prisma.testimonial.delete({ where: { id } });
  },
};

// ---------- text pages (client texts and legal pages) ----------
// Edit only: each page belongs to a fixed URL, so the admin cannot create or delete one.
const pagesResource: Resource<typeof pageSchema> = {
  schema: pageSchema,
  list: () =>
    prisma.page.findMany({ select: { id: true, slug: true, title: true, published: true, isPlaceholder: true, updatedAt: true }, orderBy: { slug: 'asc' } }),
  get: (id) => prisma.page.findUnique({ where: { id } }),
  async create() {
    throw new HttpError(405, 'Pages belong to fixed addresses on the website and cannot be added here.');
  },
  update: (id, p) => prisma.page.update({ where: { id }, data: p, select: { id: true } }),
  async remove() {
    throw new HttpError(405, 'Pages cannot be deleted. Untick Published to hide one from the website.');
  },
};

export const resources = { tours, parks, routes, rates, posts, testimonials, pages: pagesResource } as const;

function mount<S extends z.ZodType>(router: Router, path: string, r: Resource<S>, label: string): void {
  router.get(`/${path}`, asyncHandler(async (_req, res) => res.json({ data: await r.list() })));
  router.get(
    `/${path}/:id`,
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const row = await r.get(id);
      if (!row) throw new HttpError(404, `${label} not found`);
      res.json({ data: row });
    }),
  );
  router.post(
    `/${path}`,
    asyncHandler(async (req, res) => {
      const created = await r.create(r.schema.parse(req.body));
      res.status(201).json({ data: { id: created.id } });
    }),
  );
  router.put(
    `/${path}/:id`,
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      await r.update(id, r.schema.parse(req.body));
      res.json({ data: { id } });
    }),
  );
  router.delete(
    `/${path}/:id`,
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      await r.remove(id);
      res.status(204).end();
    }),
  );
}

export function contentRouter(): Router {
  const router = Router();
  mount(router, 'tours', tours, 'Tour');
  mount(router, 'parks', parks, 'Park');
  mount(router, 'routes', routes, 'Route');
  mount(router, 'rates', rates, 'Rate');
  mount(router, 'posts', posts, 'Blog post');
  mount(router, 'testimonials', testimonials, 'Testimonial');
  mount(router, 'pages', pagesResource, 'Page');

  // Quick publish toggle for tours ("unpublish instead of delete").
  router.patch(
    '/tours/:id/published',
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const published = req.body?.published;
      if (typeof published !== 'boolean') throw new FieldError('published', 'published must be true or false');
      await prisma.tour.update({ where: { id }, data: { published } });
      res.json({ data: { id, published } });
    }),
  );
  return router;
}
