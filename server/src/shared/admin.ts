// Admin schemas shared by the admin UI (react-hook-form) and the admin API.
// Self-contained (imports only zod) so both the Vite and Node builds can compile it.
// List fields accept either an array or newline-separated text, so the same schema serves the API
// (arrays) and the form textareas (strings); the parsed output is always an array.
import { z } from 'zod';

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUOTED', 'CONFIRMED', 'LOST'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const leadStatus = z.enum(LEAD_STATUSES);

export const CATEGORIES = ['SAFARI', 'KILIMANJARO', 'ZANZIBAR', 'COMBO'] as const;
export const STYLES = ['BUDGET', 'MIDRANGE', 'LUXURY'] as const;
export const LEVELS = ['LOW', 'HIGH', 'PEAK'] as const;
export const CIRCUITS = ['NORTHERN', 'SOUTHERN', 'WESTERN', 'COASTAL'] as const;
export const PARK_TYPES = ['NATIONAL_PARK', 'CONSERVATION_AREA', 'GAME_RESERVE', 'MARINE_RESERVE'] as const;

const choose = 'Choose an option';
const text = (max: number, min = 1) =>
  z.string().trim().min(min, min > 1 ? `At least ${min} characters` : 'Required').max(max, `At most ${max} characters`);
const optionalText = (max: number) => z.string().trim().max(max, `At most ${max} characters`);
const int = (min: number, max: number) => z.number('Enter a number').int('Whole numbers only').min(min).max(max);

export const slugField = z
  .string()
  .trim()
  .min(2, 'At least 2 characters')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and single hyphens only');

/** Site image path: a bundled image or an admin upload. No traversal, no external URLs. */
export const imagePath = z
  .string()
  .trim()
  .max(200)
  .regex(/^\/(images|uploads)\/[A-Za-z0-9_\-/]+\.(svg|jpg|jpeg|png|webp)$/, 'Use an uploaded image or a /images/... path')
  .refine((s) => !s.includes('..') && !s.includes('//'), 'Invalid path');

/** string[] from an array or newline-separated text; blank lines dropped. */
const lines = (maxItems: number, maxLen: number) =>
  z
    .union([z.array(z.string()), z.string()])
    .transform((v) => (Array.isArray(v) ? v : v.split('\n')).map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(maxLen, `Each line at most ${maxLen} characters`)).max(maxItems, `At most ${maxItems} lines`));

/** month numbers from an array or comma-separated text, e.g. "6, 7, 8" */
const months = z
  .union([z.array(z.number()), z.string()])
  .transform((v) => (Array.isArray(v) ? v : v.split(',').map((s) => s.trim()).filter(Boolean).map(Number)))
  .pipe(z.array(z.number().int().min(1, 'Months are 1 to 12').max(12, 'Months are 1 to 12')).min(1, 'At least one month').max(12));

const itineraryDay = z.object({
  day: int(1, 60),
  title: text(120),
  description: text(2000),
  accommodation: optionalText(160).optional(),
  meals: optionalText(120).optional(),
});
const faq = z.object({ question: text(200), answer: text(2000) });
const galleryImage = z.object({ src: imagePath, alt: text(160) });
const packingGroup = z.object({ category: text(60), items: lines(30, 120) });

export const tourSchema = z
  .object({
    slug: slugField,
    title: text(120, 3),
    category: z.enum(CATEGORIES, { error: choose }),
    style: z.enum(STYLES, { error: choose }),
    durationDays: int(1, 60),
    summary: text(300, 10),
    description: text(10000, 10),
    fromPriceUsd: int(0, 1_000_000),
    priceConfirmed: z.boolean(),
    highlights: lines(20, 160),
    itinerary: z.array(itineraryDay).max(60),
    inclusions: lines(40, 200),
    exclusions: lines(40, 200),
    faqs: z.array(faq).max(30),
    gallery: z.array(galleryImage).max(20),
    heroImage: imagePath,
    featured: z.boolean(),
    published: z.boolean(),
    sortOrder: int(0, 10000),
    parkSlugs: z.array(slugField).max(30),
    routeSlug: z.union([slugField, z.literal('')]),
  })
  .refine((t) => t.itinerary.length === 0 || t.itinerary.length <= t.durationDays, {
    message: 'Itinerary has more days than the trip',
    path: ['itinerary'],
  });

export const parkSchema = z.object({
  slug: slugField,
  name: text(120, 3),
  circuit: z.enum(CIRCUITS, { error: choose }),
  type: z.enum(PARK_TYPES, { error: choose }),
  summary: text(300, 10),
  description: text(10000, 10),
  wildlife: lines(40, 80),
  bestMonths: months,
  activities: lines(30, 120),
  heroImage: imagePath,
  sortOrder: int(0, 10000),
  isPlaceholder: z.boolean(),
  unescoSite: z.boolean().default(false),
});

export const routeSchema = z
  .object({
    slug: slugField,
    name: text(120, 3),
    minDays: int(1, 15),
    maxDays: int(1, 15),
    successRate: int(0, 100),
    successRateConfirmed: z.boolean().default(false),
    difficulty: int(1, 5),
    summary: text(300, 10),
    description: text(10000, 10),
    itinerary: z.array(itineraryDay).max(15),
    packingList: z.array(packingGroup).max(12),
    heroImage: imagePath,
    sortOrder: int(0, 10000),
    isPlaceholder: z.boolean(),
  })
  .refine((r) => r.minDays <= r.maxDays, { message: 'Must be at least the minimum', path: ['maxDays'] });

export const rateSchema = z.object({
  category: z.enum(CATEGORIES, { error: choose }),
  style: z.enum(STYLES, { error: choose }),
  level: z.enum(LEVELS, { error: choose }),
  label: text(60),
  months,
  pricePerPersonDayUsd: int(1, 100_000),
  notes: optionalText(500),
  confirmed: z.boolean(),
});

export const blogPostSchema = z.object({
  slug: slugField,
  title: text(160, 3),
  excerpt: text(300, 10),
  body: text(50_000, 10),
  category: text(60),
  coverImage: imagePath,
  author: text(100),
  published: z.boolean(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
});

/**
 * Text pages stored in the Page table (the client's own texts and the legal pages). The slug is
 * fixed: pages are edited, never created or deleted from the admin.
 */
export const pageSchema = z.object({
  title: text(200, 2),
  metaDescription: text(320, 10),
  body: text(50_000, 10),
  published: z.boolean(),
});

export const testimonialSchema = z.object({
  name: text(100, 2),
  country: optionalText(80),
  rating: int(1, 5),
  quote: text(2000, 10),
  tripName: optionalText(160),
  travelDate: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'), z.literal('')]),
  published: z.boolean(),
  isPlaceholder: z.boolean(),
  /** A real, consented review checked by the team. Only verified reviews get Review structured data. */
  verified: z.boolean().default(false),
}).refine((t) => !(t.verified && t.isPlaceholder), {
  message: 'A sample (placeholder) review cannot be marked verified',
  path: ['verified'],
});

export const leadUpdateSchema = z
  .object({
    status: leadStatus.optional(),
    internalNotes: optionalText(5000).optional(),
  })
  .refine((v) => v.status !== undefined || v.internalNotes !== undefined, 'Nothing to update');

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254),
  password: z.string().max(200),
});

export const PASSWORD_MIN = 12;
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password').max(200),
    newPassword: z.string().min(PASSWORD_MIN, `At least ${PASSWORD_MIN} characters`).max(200, 'At most 200 characters'),
    confirmPassword: z.string().max(200),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })
  .refine((v) => v.newPassword !== v.currentPassword, { message: 'Choose a different password', path: ['newPassword'] });

export type TourForm = z.input<typeof tourSchema>;
export type ParkForm = z.input<typeof parkSchema>;
export type RouteForm = z.input<typeof routeSchema>;
export type RateForm = z.input<typeof rateSchema>;
export type BlogPostForm = z.input<typeof blogPostSchema>;
export type TestimonialForm = z.input<typeof testimonialSchema>;
