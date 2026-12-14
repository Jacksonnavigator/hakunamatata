// Form schemas shared by the client (react-hook-form) and the server (request validation).
// Self-contained on purpose: imports only zod, so both the Vite and Node builds can compile it.
import { z } from 'zod';

export const INTERESTS = [
  { value: 'SAFARI', label: 'Wildlife safari' },
  { value: 'KILIMANJARO', label: 'Climb Kilimanjaro' },
  { value: 'ZANZIBAR', label: 'Zanzibar beaches' },
  { value: 'CULTURE', label: 'Culture & local communities' },
  { value: 'WALKING', label: 'Walking safaris' },
  { value: 'BIRDING', label: 'Birding' },
] as const;

export const BUDGETS = [
  { value: 'UNDER_2000', label: 'Under $2,000 per person' },
  { value: '2000_4000', label: '$2,000 to $4,000 per person' },
  { value: '4000_7000', label: '$4,000 to $7,000 per person' },
  { value: 'OVER_7000', label: 'Over $7,000 per person' },
  { value: 'UNSURE', label: 'Not sure yet' },
] as const;

/**
 * Amount-free labels for the same budget values, used while prices are hidden (SHOW_PRICES off).
 * DRAFT wording (client feedback pass, see CONTENT_TODO.md).
 */
export const BUDGETS_NO_AMOUNTS: readonly { value: (typeof BUDGETS)[number]['value']; label: string }[] = [
  { value: 'UNDER_2000', label: 'Value-focused' },
  { value: '2000_4000', label: 'Mid-range' },
  { value: '4000_7000', label: 'Premium' },
  { value: 'OVER_7000', label: 'Top-end' },
  { value: 'UNSURE', label: 'Not sure yet' },
];

/** Budget options for the current price mode. */
export const budgetOptions = (showPrices: boolean) => (showPrices ? BUDGETS : BUDGETS_NO_AMOUNTS);

export const ACCOMMODATION = [
  { value: 'BUDGET', label: 'Budget', description: 'Comfortable camps and lodges' },
  { value: 'MIDRANGE', label: 'Mid-range', description: 'Quality lodges and tented camps' },
  { value: 'LUXURY', label: 'Luxury', description: 'Top lodges and exclusive camps' },
] as const;

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  country: 80,
  message: 2000,
  honeypot: 200,
  maxTripDays: 60,
  maxTravellers: 20,
} as const;

type Values<T extends readonly { value: string }[]> = T[number]['value'];
const enumOf = <T extends readonly { value: string }[]>(items: T, message = 'Choose an option') =>
  z.enum(items.map((i) => i.value) as [Values<T>, ...Values<T>[]], { error: message });

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Parses YYYY-MM-DD as a UTC date; returns null if malformed or not a real calendar date. */
export function parseIsoDate(s: string): Date | null {
  if (!ISO_DATE.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : d;
}

/** Today's date (UTC) as YYYY-MM-DD. A one-day grace covers time zones ahead of UTC. */
export const todayIso = (now = new Date()): string => new Date(now.getTime() - DAY_MS).toISOString().slice(0, 10);

/** Error message for an invalid arrival/departure pair, or null. Used by the schema and the form's date step. */
export function dateRangeIssue(arrival: string, departure: string): string | null {
  const a = parseIsoDate(arrival);
  const d = parseIsoDate(departure);
  if (!a || !d) return null;
  const days = (d.getTime() - a.getTime()) / DAY_MS + 1;
  if (days < 1) return 'Departure must be on or after arrival';
  if (days > LIMITS.maxTripDays) return `Trips can be up to ${LIMITS.maxTripDays} days`;
  return null;
}
const isoDate = z.string().refine((s) => parseIsoDate(s) !== null, 'Enter a valid date');
const futureDate = isoDate.refine((s) => s >= todayIso(), 'Choose a date from today onwards');

const name = z.string().trim().min(2, 'Please enter your name').max(LIMITS.name);
const email = z.email('Enter a valid email address').max(LIMITS.email);
const phone = z
  .string()
  .trim()
  .max(LIMITS.phone)
  .regex(/^[+()\d\s-]*$/, 'Use digits, spaces, +, - and brackets only');
const country = z.string().trim().max(LIMITS.country);
const message = z.string().trim().max(LIMITS.message, `Keep it under ${LIMITS.message} characters`);
const adults = z.number('Enter a number').int().min(1, 'At least 1 adult').max(LIMITS.maxTravellers);
const children = z.number('Enter a number').int().min(0).max(LIMITS.maxTravellers);
/** Hidden field real users never see or fill. Accepted by the schema so bots get no signal; checked by the handler. */
const honeypot = z.string().max(LIMITS.honeypot).optional();

export const planSafariSchema = z
  .object({
    arrivalDate: futureDate,
    departureDate: isoDate,
    adults,
    children,
    interests: z.array(enumOf(INTERESTS)).min(1, 'Choose at least one interest').max(INTERESTS.length),
    budget: enumOf(BUDGETS),
    accommodation: enumOf(ACCOMMODATION),
    name,
    email,
    phone: phone.optional(),
    country: country.optional(),
    message: message.optional(),
    website: honeypot,
  })
  .superRefine((v, ctx) => {
    const issue = dateRangeIssue(v.arrivalDate, v.departureDate);
    if (issue) ctx.addIssue({ code: 'custom', path: ['departureDate'], message: issue });
  });

export type PlanSafariInput = z.input<typeof planSafariSchema>;
export type PlanSafari = z.output<typeof planSafariSchema>;

/** Fields validated on each step of the Plan My Safari form. */
export const PLAN_STEPS = [
  { id: 'dates', title: 'Dates', fields: ['arrivalDate', 'departureDate'] },
  { id: 'travellers', title: 'Travellers', fields: ['adults', 'children'] },
  { id: 'interests', title: 'Interests', fields: ['interests'] },
  { id: 'style', title: 'Budget & comfort', fields: ['budget', 'accommodation'] },
  { id: 'contact', title: 'Your details', fields: ['name', 'email', 'phone', 'country', 'message'] },
] as const satisfies readonly { id: string; title: string; fields: readonly (keyof PlanSafariInput)[] }[];

export const bookingSchema = z.object({
  tourSlug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Choose a trip'),
  startDate: futureDate,
  adults,
  children,
  name,
  email,
  phone: phone.optional(),
  country: country.optional(),
  message: message.optional(),
  website: honeypot,
});

export type BookingInput = z.input<typeof bookingSchema>;
export type Booking = z.output<typeof bookingSchema>;

/** Booking references: unguessable, unambiguous characters (no 0/O, 1/I/L). */
export const BOOKING_REFERENCE = /^HMT-[A-HJKMNP-Z2-9]{10}$/;

// ---------- Phase 5: contact, newsletter, search ----------

export const CONTACT_LIMITS = { subject: 120, message: 2000 } as const;

export const contactSchema = z.object({
  name,
  email,
  phone: phone.optional(),
  subject: z.string().trim().max(CONTACT_LIMITS.subject, `At most ${CONTACT_LIMITS.subject} characters`).optional(),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(CONTACT_LIMITS.message, `Keep it under ${CONTACT_LIMITS.message} characters`),
  website: honeypot,
});
export type ContactInput = z.input<typeof contactSchema>;
export type Contact = z.output<typeof contactSchema>;

export const newsletterSchema = z.object({
  email,
  /** Explicit opt-in: the checkbox must be ticked. */
  consent: z.literal(true, { error: 'Please tick the box to confirm you want our emails' }),
  website: honeypot,
});
export type NewsletterInput = z.input<typeof newsletterSchema>;

/** Unsubscribe tokens are 32 random bytes, base64url-encoded (43 characters). */
export const UNSUBSCRIBE_TOKEN = /^[A-Za-z0-9_-]{43}$/;
export const unsubscribeSchema = z.object({ token: z.string().regex(UNSUBSCRIBE_TOKEN, 'Invalid unsubscribe link') });

export const SEARCH_LIMITS = { min: 2, max: 100, perType: 8 } as const;
export const searchQuery = z.object({
  q: z
    .string()
    .trim()
    .max(SEARCH_LIMITS.max, `Search terms can be up to ${SEARCH_LIMITS.max} characters`)
    .default(''),
});