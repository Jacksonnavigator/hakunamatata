// Inbox: enquiries and bookings, dashboard counts and CSV export.
import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import { LEAD_STATUSES, leadStatus, leadUpdateSchema, type LeadStatus } from '../shared/admin.ts';
import { toCsv, type CsvColumn } from './csv.ts';

export const idParams = z.object({ id: z.string().regex(/^[a-z0-9]{20,40}$/, 'Invalid id') });

const blankToUndef = (v: unknown) => (v === '' ? undefined : v);
const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const inboxQuery = z.object({
  q: z.preprocess(blankToUndef, z.string().trim().max(100).optional()),
  status: z.preprocess(blankToUndef, leadStatus.optional()),
  type: z.preprocess(blankToUndef, z.enum(['PLAN_MY_SAFARI', 'TOUR', 'CONTACT']).optional()),
  page: z.preprocess(blankToUndef, z.coerce.number().int().min(1).max(10_000).default(1)),
  pageSize: z.preprocess(blankToUndef, z.coerce.number().int().min(5).max(100).default(20)),
});

export const exportQuery = z
  .object({
    status: z.preprocess(blankToUndef, leadStatus.optional()),
    from: z.preprocess(blankToUndef, isoDay.optional()),
    to: z.preprocess(blankToUndef, isoDay.optional()),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: '"from" must be on or before "to"', path: ['from'] });

const dayRange = (from?: string, to?: string): Prisma.DateTimeFilter | undefined =>
  from || to
    ? {
        ...(from ? { gte: new Date(`${from}T00:00:00Z`) } : {}),
        ...(to ? { lt: new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000) } : {}),
      }
    : undefined;

const enquiryListSelect = {
  id: true, type: true, status: true, name: true, email: true, country: true,
  arrivalDate: true, adults: true, children: true, estimateLowUsd: true, estimateHighUsd: true,
  createdAt: true, tour: { select: { title: true } },
} satisfies Prisma.EnquirySelect;

const bookingListSelect = {
  id: true, reference: true, status: true, name: true, email: true, tourTitle: true,
  startDate: true, adults: true, children: true, totalEstimateUsd: true, depositUsd: true, createdAt: true,
} satisfies Prisma.BookingSelect;

function countsByStatus(rows: { status: LeadStatus; _count: { _all: number } }[]): Record<LeadStatus, number> {
  const out = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const r of rows) out[r.status] = r._count._all;
  return out;
}

const pageMeta = (total: number, page: number, pageSize: number) => ({
  total,
  page,
  pageSize,
  pages: Math.max(1, Math.ceil(total / pageSize)),
});

const exportColumns: CsvColumn<Prisma.EnquiryGetPayload<{ include: { tour: { select: { title: true } } } }>>[] = [
  { header: 'Received (UTC)', value: (e) => e.createdAt },
  { header: 'Type', value: (e) => e.type },
  { header: 'Status', value: (e) => e.status },
  { header: 'Name', value: (e) => e.name },
  { header: 'Email', value: (e) => e.email },
  { header: 'Phone', value: (e) => e.phone },
  { header: 'Country', value: (e) => e.country },
  { header: 'Tour', value: (e) => e.tour?.title },
  { header: 'Arrival', value: (e) => e.arrivalDate?.toISOString().slice(0, 10) },
  { header: 'Departure', value: (e) => e.departureDate?.toISOString().slice(0, 10) },
  { header: 'Adults', value: (e) => e.adults },
  { header: 'Children', value: (e) => e.children },
  { header: 'Interests', value: (e) => (Array.isArray(e.interests) ? (e.interests as string[]) : []) },
  { header: 'Budget', value: (e) => e.budget },
  { header: 'Accommodation', value: (e) => e.accommodation },
  { header: 'Estimate low (USD)', value: (e) => e.estimateLowUsd },
  { header: 'Estimate high (USD)', value: (e) => e.estimateHighUsd },
  { header: 'Message', value: (e) => e.message },
  { header: 'Internal notes', value: (e) => e.internalNotes },
];

export function leadsRouter(): Router {
  const router = Router();

  router.get(
    '/dashboard',
    asyncHandler(async (_req, res) => {
      const [enquiryCounts, bookingCounts, latestEnquiries, latestBookings] = await Promise.all([
        prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.booking.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.enquiry.findMany({ select: enquiryListSelect, orderBy: { createdAt: 'desc' }, take: 10 }),
        prisma.booking.findMany({ select: bookingListSelect, orderBy: { createdAt: 'desc' }, take: 10 }),
      ]);
      const enquiries = countsByStatus(enquiryCounts);
      const bookings = countsByStatus(bookingCounts);
      const total = Object.fromEntries(LEAD_STATUSES.map((s) => [s, enquiries[s] + bookings[s]]));
      res.json({ data: { counts: { enquiries, bookings, total }, latestEnquiries, latestBookings } });
    }),
  );

  // ----- enquiries -----
  router.get(
    '/enquiries',
    asyncHandler(async (req, res) => {
      const q = inboxQuery.parse(req.query);
      const where: Prisma.EnquiryWhereInput = {
        ...(q.status ? { status: q.status } : {}),
        ...(q.type ? { type: q.type } : {}),
        ...(q.q ? { OR: [{ name: { contains: q.q } }, { email: { contains: q.q } }, { message: { contains: q.q } }] } : {}),
      };
      const [total, rows] = await Promise.all([
        prisma.enquiry.count({ where }),
        prisma.enquiry.findMany({ where, select: enquiryListSelect, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      ]);
      res.json({ data: rows, meta: pageMeta(total, q.page, q.pageSize) });
    }),
  );

  // Registered before /enquiries/:id so "export.csv" is not taken as an id.
  router.get(
    '/enquiries/export.csv',
    asyncHandler(async (req, res) => {
      const q = exportQuery.parse(req.query);
      const rows = await prisma.enquiry.findMany({
        where: { ...(q.status ? { status: q.status } : {}), ...(dayRange(q.from, q.to) ? { createdAt: dayRange(q.from, q.to) } : {}) },
        include: { tour: { select: { title: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10_000,
      });
      const stamp = new Date().toISOString().slice(0, 10);
      res.set({
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="enquiries-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      });
      res.send(toCsv(rows, exportColumns));
    }),
  );

  router.get(
    '/enquiries/:id',
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const enquiry = await prisma.enquiry.findUnique({ where: { id }, include: { tour: { select: { title: true, slug: true } } } });
      if (!enquiry) throw new HttpError(404, 'Enquiry not found');
      res.json({ data: enquiry });
    }),
  );

  router.patch(
    '/enquiries/:id',
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const input = leadUpdateSchema.parse(req.body);
      const updated = await prisma.enquiry.update({ where: { id }, data: input });
      res.json({ data: updated });
    }),
  );

  // ----- bookings -----
  router.get(
    '/bookings',
    asyncHandler(async (req, res) => {
      const q = inboxQuery.parse(req.query);
      const where: Prisma.BookingWhereInput = {
        ...(q.status ? { status: q.status } : {}),
        ...(q.q
          ? { OR: [{ name: { contains: q.q } }, { email: { contains: q.q } }, { reference: { contains: q.q.toUpperCase() } }, { tourTitle: { contains: q.q } }] }
          : {}),
      };
      const [total, rows] = await Promise.all([
        prisma.booking.count({ where }),
        prisma.booking.findMany({ where, select: bookingListSelect, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      ]);
      res.json({ data: rows, meta: pageMeta(total, q.page, q.pageSize) });
    }),
  );

  router.get(
    '/bookings/:id',
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const booking = await prisma.booking.findUnique({ where: { id }, include: { tour: { select: { slug: true } } } });
      if (!booking) throw new HttpError(404, 'Booking not found');
      res.json({ data: booking });
    }),
  );

  router.patch(
    '/bookings/:id',
    asyncHandler(async (req, res) => {
      const { id } = idParams.parse(req.params);
      const input = leadUpdateSchema.parse(req.body);
      const updated = await prisma.booking.update({ where: { id }, data: input });
      res.json({ data: updated });
    }),
  );

  return router;
}
