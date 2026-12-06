// Declarative config for the admin CRUD screens. Each resource maps to /api/admin/<path> and is
// validated with the same shared Zod schema the server uses.
import type { z } from 'zod';
import {
  CATEGORIES,
  CIRCUITS,
  LEVELS,
  PARK_TYPES,
  STYLES,
  blogPostSchema,
  parkSchema,
  rateSchema,
  routeSchema,
  pageSchema,
  testimonialSchema,
  tourSchema,
} from '@shared/admin';

export type Row = Record<string, unknown> & { id: string };

export type FieldDef =
  | { name: string; label: string; kind: 'text' | 'textarea' | 'number' | 'checkbox' | 'date' | 'image' | 'lines' | 'months'; hint?: string; wide?: boolean; rows?: number }
  | { name: string; label: string; kind: 'select'; options: readonly string[]; hint?: string; wide?: boolean }
  | { name: string; label: string; kind: 'parks' | 'route'; hint?: string; wide?: boolean }
  | { name: string; label: string; kind: 'list'; itemLabel: string; fields: FieldDef[]; empty: () => Record<string, unknown>; hint?: string; wide?: boolean };

export interface Column {
  header: string;
  cell: (row: Row) => string;
}

export interface ResourceConfig {
  path: string;
  label: string;
  singular: string;
  schema: z.ZodType<Record<string, unknown>, Record<string, unknown>>;
  fields: FieldDef[];
  defaults: () => Record<string, unknown>;
  columns: Column[];
  title: (row: Row) => string;
  /** Has a published flag shown in the list. */
  publishable?: boolean;
  /** Rows are edited only: no New or Delete buttons (e.g. text pages tied to fixed URLs). */
  fixed?: boolean;
  /** Public page for a row, opened from the list. */
  publicUrl?: (row: Row) => string | null;
}

const today = () => new Date().toISOString().slice(0, 10);
const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ');
export const optionLabel = titleCase;

const itineraryFields: FieldDef[] = [
  { name: 'day', label: 'Day', kind: 'number' },
  { name: 'title', label: 'Title', kind: 'text' },
  { name: 'description', label: 'Description', kind: 'textarea', wide: true },
  { name: 'accommodation', label: 'Accommodation', kind: 'text' },
  { name: 'meals', label: 'Meals', kind: 'text' },
];
const emptyDay = () => ({ day: 1, title: '', description: '', accommodation: '', meals: '' });

export const RESOURCES: ResourceConfig[] = [
  {
    path: 'tours',
    label: 'Tours',
    singular: 'tour',
    schema: tourSchema as unknown as ResourceConfig['schema'],
    publishable: true,
    publicUrl: (r) => (r.published ? `/safaris/${r.slug}` : null),
    title: (r) => String(r.title),
    columns: [
      { header: 'Title', cell: (r) => String(r.title) },
      { header: 'Category', cell: (r) => titleCase(String(r.category)) },
      { header: 'Days', cell: (r) => String(r.durationDays) },
      { header: 'From', cell: (r) => `US$${Number(r.fromPriceUsd).toLocaleString('en-US')}` },
      { header: 'Bookings', cell: (r) => String(r.bookingCount ?? 0) },
    ],
    defaults: () => ({
      slug: '', title: '', category: 'SAFARI', style: 'MIDRANGE', durationDays: 3, summary: '', description: '',
      fromPriceUsd: 0, priceConfirmed: false, highlights: '', itinerary: [], inclusions: '', exclusions: '',
      faqs: [], gallery: [], heroImage: '', featured: false, published: false, sortOrder: 100, parkSlugs: [], routeSlug: '',
    }),
    fields: [
      { name: 'title', label: 'Title', kind: 'text' },
      { name: 'slug', label: 'URL slug', kind: 'text', hint: 'Lowercase words joined by hyphens, e.g. serengeti-5-day-safari' },
      { name: 'category', label: 'Category', kind: 'select', options: CATEGORIES },
      { name: 'style', label: 'Style', kind: 'select', options: STYLES },
      { name: 'durationDays', label: 'Duration (days)', kind: 'number' },
      { name: 'fromPriceUsd', label: 'From price per person (USD)', kind: 'number', hint: 'Not shown publicly while prices are hidden (SHOW_PRICES off)' },
      { name: 'priceConfirmed', label: 'Price confirmed (hide the "indicative" note)', kind: 'checkbox', hint: 'Not shown publicly while prices are hidden (SHOW_PRICES off)' },
      { name: 'sortOrder', label: 'Sort order', kind: 'number', hint: 'Lower numbers are listed first' },
      { name: 'featured', label: 'Featured on the home page', kind: 'checkbox' },
      { name: 'published', label: 'Published (visible on the website)', kind: 'checkbox' },
      { name: 'summary', label: 'Summary', kind: 'textarea', wide: true, rows: 3 },
      { name: 'description', label: 'Description', kind: 'textarea', wide: true, rows: 8 },
      { name: 'heroImage', label: 'Hero image', kind: 'image', wide: true },
      { name: 'parkSlugs', label: 'Parks visited', kind: 'parks', wide: true },
      { name: 'routeSlug', label: 'Kilimanjaro route', kind: 'route' },
      { name: 'highlights', label: 'Highlights', kind: 'lines', wide: true, hint: 'One per line' },
      { name: 'inclusions', label: 'Included', kind: 'lines', hint: 'One per line' },
      { name: 'exclusions', label: 'Not included', kind: 'lines', hint: 'One per line' },
      { name: 'itinerary', label: 'Itinerary', kind: 'list', itemLabel: 'Day', fields: itineraryFields, empty: emptyDay, wide: true },
      {
        name: 'faqs', label: 'FAQs', kind: 'list', itemLabel: 'Question', wide: true,
        fields: [
          { name: 'question', label: 'Question', kind: 'text', wide: true },
          { name: 'answer', label: 'Answer', kind: 'textarea', wide: true },
        ],
        empty: () => ({ question: '', answer: '' }),
      },
      {
        name: 'gallery', label: 'Gallery', kind: 'list', itemLabel: 'Image', wide: true,
        fields: [
          { name: 'src', label: 'Image', kind: 'image', wide: true },
          { name: 'alt', label: 'Alt text', kind: 'text', wide: true },
        ],
        empty: () => ({ src: '', alt: '' }),
      },
    ],
  },
  {
    path: 'parks',
    label: 'Parks',
    singular: 'park',
    schema: parkSchema as unknown as ResourceConfig['schema'],
    publicUrl: (r) => `/parks/${r.slug}`,
    title: (r) => String(r.name),
    columns: [
      { header: 'Name', cell: (r) => String(r.name) },
      { header: 'Circuit', cell: (r) => titleCase(String(r.circuit)) },
      { header: 'Type', cell: (r) => titleCase(String(r.type)) },
      { header: 'Tours', cell: (r) => String((r._count as { tours: number } | undefined)?.tours ?? 0) },
    ],
    defaults: () => ({
      slug: '', name: '', circuit: 'NORTHERN', type: 'NATIONAL_PARK', summary: '', description: '', wildlife: '',
      bestMonths: '', activities: '', heroImage: '', sortOrder: 100, isPlaceholder: false, unescoSite: false,
    }),
    fields: [
      { name: 'name', label: 'Name', kind: 'text' },
      { name: 'slug', label: 'URL slug', kind: 'text' },
      { name: 'circuit', label: 'Circuit', kind: 'select', options: CIRCUITS },
      { name: 'type', label: 'Type', kind: 'select', options: PARK_TYPES },
      { name: 'bestMonths', label: 'Best months', kind: 'months', hint: 'Month numbers separated by commas, e.g. 6, 7, 8, 9' },
      { name: 'sortOrder', label: 'Sort order', kind: 'number' },
      { name: 'isPlaceholder', label: 'Draft copy (flagged as placeholder)', kind: 'checkbox' },
      { name: 'unescoSite', label: 'UNESCO World Heritage Site (confirmed)', kind: 'checkbox' },
      { name: 'summary', label: 'Summary', kind: 'textarea', wide: true, rows: 3 },
      { name: 'description', label: 'Description', kind: 'textarea', wide: true, rows: 8 },
      { name: 'heroImage', label: 'Hero image', kind: 'image', wide: true },
      { name: 'wildlife', label: 'Wildlife', kind: 'lines', hint: 'One per line' },
      { name: 'activities', label: 'Activities', kind: 'lines', hint: 'One per line' },
    ],
  },
  {
    path: 'routes',
    label: 'Kilimanjaro routes',
    singular: 'route',
    schema: routeSchema as unknown as ResourceConfig['schema'],
    publicUrl: (r) => `/kilimanjaro/routes/${r.slug}`,
    title: (r) => String(r.name),
    columns: [
      { header: 'Name', cell: (r) => String(r.name) },
      { header: 'Days', cell: (r) => `${r.minDays}–${r.maxDays}` },
      { header: 'Success', cell: (r) => `${r.successRate}%${r.successRateConfirmed ? '' : ' (unconfirmed)'}` },
      { header: 'Difficulty', cell: (r) => `${r.difficulty}/5` },
    ],
    defaults: () => ({
      slug: '', name: '', minDays: 6, maxDays: 7, successRate: 85, successRateConfirmed: false, difficulty: 3, summary: '', description: '',
      itinerary: [], packingList: [], heroImage: '', sortOrder: 100, isPlaceholder: false,
    }),
    fields: [
      { name: 'name', label: 'Name', kind: 'text' },
      { name: 'slug', label: 'URL slug', kind: 'text' },
      { name: 'minDays', label: 'Minimum days', kind: 'number' },
      { name: 'maxDays', label: 'Maximum days', kind: 'number' },
      { name: 'successRate', label: 'Summit success rate (%)', kind: 'number' },
      { name: 'successRateConfirmed', label: 'Success rate is a confirmed, real figure (shown publicly)', kind: 'checkbox' },
      { name: 'difficulty', label: 'Difficulty (1–5)', kind: 'number' },
      { name: 'sortOrder', label: 'Sort order', kind: 'number' },
      { name: 'isPlaceholder', label: 'Draft copy (flagged as placeholder)', kind: 'checkbox' },
      { name: 'summary', label: 'Summary', kind: 'textarea', wide: true, rows: 3 },
      { name: 'description', label: 'Description', kind: 'textarea', wide: true, rows: 8 },
      { name: 'heroImage', label: 'Hero image', kind: 'image', wide: true },
      { name: 'itinerary', label: 'Itinerary', kind: 'list', itemLabel: 'Day', fields: itineraryFields, empty: emptyDay, wide: true },
      {
        name: 'packingList', label: 'Packing list', kind: 'list', itemLabel: 'Group', wide: true,
        fields: [
          { name: 'category', label: 'Group', kind: 'text' },
          { name: 'items', label: 'Items', kind: 'lines', hint: 'One per line', wide: true },
        ],
        empty: () => ({ category: '', items: '' }),
      },
    ],
  },
  {
    path: 'rates',
    label: 'Rates',
    singular: 'rate',
    schema: rateSchema as unknown as ResourceConfig['schema'],
    title: (r) => `${titleCase(String(r.category))} · ${titleCase(String(r.style))} · ${r.label}`,
    columns: [
      { header: 'Category', cell: (r) => titleCase(String(r.category)) },
      { header: 'Style', cell: (r) => titleCase(String(r.style)) },
      { header: 'Season', cell: (r) => String(r.label) },
      { header: 'Per person/day', cell: (r) => `US$${Number(r.pricePerPersonDayUsd).toLocaleString('en-US')}` },
      { header: 'Confirmed', cell: (r) => (r.confirmed ? 'Yes' : 'No') },
    ],
    defaults: () => ({ category: 'SAFARI', style: 'MIDRANGE', level: 'HIGH', label: '', months: '', pricePerPersonDayUsd: 100, notes: '', confirmed: false }),
    fields: [
      { name: 'category', label: 'Category', kind: 'select', options: CATEGORIES },
      { name: 'style', label: 'Style', kind: 'select', options: STYLES },
      { name: 'level', label: 'Season level', kind: 'select', options: LEVELS },
      { name: 'label', label: 'Season label', kind: 'text', hint: 'e.g. High season' },
      { name: 'months', label: 'Months', kind: 'months', hint: 'Month numbers separated by commas' },
      { name: 'pricePerPersonDayUsd', label: 'Price per person per day (USD)', kind: 'number', hint: 'Not shown publicly while prices are hidden (SHOW_PRICES off)' },
      { name: 'confirmed', label: 'Price confirmed', kind: 'checkbox' },
      { name: 'notes', label: 'Notes', kind: 'textarea', wide: true, rows: 3 },
    ],
  },
  {
    path: 'posts',
    label: 'Blog posts',
    singular: 'blog post',
    schema: blogPostSchema as unknown as ResourceConfig['schema'],
    publishable: true,
    title: (r) => String(r.title),
    columns: [
      { header: 'Title', cell: (r) => String(r.title) },
      { header: 'Category', cell: (r) => String(r.category) },
      { header: 'Date', cell: (r) => String(r.publishedAt ?? '').slice(0, 10) },
    ],
    defaults: () => ({ slug: '', title: '', excerpt: '', body: '', category: '', coverImage: '', author: 'Hakuna Matata Tanzania', published: false, publishedAt: today() }),
    fields: [
      { name: 'title', label: 'Title', kind: 'text' },
      { name: 'slug', label: 'URL slug', kind: 'text' },
      { name: 'category', label: 'Category', kind: 'text' },
      { name: 'author', label: 'Author', kind: 'text' },
      { name: 'publishedAt', label: 'Publish date', kind: 'date' },
      { name: 'published', label: 'Published', kind: 'checkbox' },
      { name: 'excerpt', label: 'Excerpt', kind: 'textarea', wide: true, rows: 3 },
      { name: 'body', label: 'Body', kind: 'textarea', wide: true, rows: 16, hint: 'Plain text; blank lines separate paragraphs' },
      { name: 'coverImage', label: 'Cover image', kind: 'image', wide: true },
    ],
  },
  {
    path: 'testimonials',
    label: 'Testimonials',
    singular: 'testimonial',
    schema: testimonialSchema as unknown as ResourceConfig['schema'],
    publishable: true,
    title: (r) => `Testimonial from ${r.name}`,
    columns: [
      { header: 'Name', cell: (r) => String(r.name) },
      { header: 'Rating', cell: (r) => `${r.rating}/5` },
      { header: 'Trip', cell: (r) => String(r.tripName ?? '—') },
      { header: 'Verified', cell: (r) => (r.verified ? 'Yes' : r.isPlaceholder ? 'Sample' : 'No') },
    ],
    defaults: () => ({ name: '', country: '', rating: 5, quote: '', tripName: '', travelDate: '', published: false, isPlaceholder: false, verified: false }),
    fields: [
      { name: 'name', label: 'Guest name', kind: 'text' },
      { name: 'country', label: 'Country', kind: 'text' },
      { name: 'rating', label: 'Rating (1–5)', kind: 'number' },
      { name: 'tripName', label: 'Trip', kind: 'text' },
      { name: 'travelDate', label: 'Travel date', kind: 'date' },
      { name: 'published', label: 'Published', kind: 'checkbox' },
      { name: 'isPlaceholder', label: 'Sample (placeholder) testimonial', kind: 'checkbox' },
      { name: 'verified', label: 'Verified real review (adds review structured data)', kind: 'checkbox' },
      { name: 'quote', label: 'Quote', kind: 'textarea', wide: true, rows: 6 },
    ],
  },
  {
    path: 'pages',
    label: 'Pages',
    singular: 'page',
    schema: pageSchema as unknown as ResourceConfig['schema'],
    fixed: true,
    publishable: true,
    publicUrl: (r) => `/${String(r.slug)}`,
    title: (r) => String(r.title),
    columns: [
      { header: 'Address', cell: (r) => `/${String(r.slug)}` },
      { header: 'Title', cell: (r) => String(r.title) },
      { header: 'Updated', cell: (r) => String(r.updatedAt ?? '').slice(0, 10) },
    ],
    defaults: () => ({ title: '', metaDescription: '', body: '', published: true }),
    fields: [
      { name: 'title', label: 'Page title', kind: 'text', wide: true },
      { name: 'metaDescription', label: 'Search engine description', kind: 'textarea', wide: true, rows: 3, hint: 'Shown in search results. About 150 characters.' },
      { name: 'published', label: 'Published (visible on the website)', kind: 'checkbox' },
      {
        name: 'body',
        label: 'Page text',
        kind: 'textarea',
        wide: true,
        rows: 24,
        hint: 'Separate paragraphs with a blank line. "## " starts a heading, "* " or "- " starts a list item.',
      },
    ],
  },];

/** API row -> form values: arrays to newline/comma text, dates to YYYY-MM-DD, nulls to ''. */
export function toForm(fields: FieldDef[], row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = row[f.name];
    switch (f.kind) {
      case 'lines':
        out[f.name] = Array.isArray(v) ? v.join('\n') : (v ?? '');
        break;
      case 'months':
        out[f.name] = Array.isArray(v) ? v.join(', ') : (v ?? '');
        break;
      case 'date':
        out[f.name] = typeof v === 'string' ? v.slice(0, 10) : '';
        break;
      case 'list':
        out[f.name] = Array.isArray(v) ? v.map((item) => toForm(f.fields, item as Record<string, unknown>)) : [];
        break;
      case 'parks':
        out[f.name] = Array.isArray(v) ? v : [];
        break;
      case 'checkbox':
        out[f.name] = Boolean(v);
        break;
      default:
        out[f.name] = v ?? '';
    }
  }
  return out;
}
