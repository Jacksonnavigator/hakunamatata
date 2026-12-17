import { z } from 'zod';

const bool = z
  .enum(['true', 'false', ''])
  .optional()
  .transform((v) => v === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  MAIL_TRANSPORT: z.enum(['log', 'smtp', 'resend']).default('log'),
  MAIL_FROM: z.string().optional(),
  OWNER_EMAIL: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  PAYMENTS_ENABLED: bool,
  STRIPE_SECRET_KEY: z.string().optional(),
  UPLOAD_DIR: z.string().default('uploads'),
  // Public site URL used in email links
  SITE_URL: z.url().default('http://localhost:5173'),
  // Form endpoints: max submissions per IP per 15 minutes
  FORM_RATE_LIMIT: z.coerce.number().int().positive().default(10),
  // Public API: max requests per IP per 15 minutes. Default 300 in production (higher in dev/test);
  // set higher only for local QA crawls against a production-mode server.
  API_RATE_LIMIT: z.coerce.number().int().positive().optional(),
  // Deposit bank-transfer details. Unset values show a visible placeholder.
  BANK_ACCOUNT_NAME: z.string().optional(),
  BANK_NAME: z.string().optional(),
  BANK_ACCOUNT_NUMBER: z.string().optional(),
  BANK_SWIFT: z.string().optional(),
  BANK_BRANCH: z.string().optional(),
  // Public contact details. Unset values show a "to be confirmed" label while SHOW_DRAFT_LABELS is on;
  // otherwise the line or tile is left out.
  CONTACT_EMAIL: z.string().optional(),
  /** Operations: guests with a confirmed trip and on-trip support. Shown on Contact and in the footer. */
  OPERATIONS_EMAIL: z.string().optional(),
  CONTACT_PHONE: z.string().optional(),
  /** International format, digits only or with + and spaces, e.g. +255 700 000 000 */
  WHATSAPP_NUMBER: z.string().optional(),
  OFFICE_ARUSHA_ADDRESS: z.string().optional(),
  OFFICE_DAR_ADDRESS: z.string().optional(),
  OFFICE_ZANZIBAR_ADDRESS: z.string().optional(),
  // Show draft labels ("to be confirmed", placeholders, sample reviews) to visitors. Defaults to true outside
  // production so the team sees what is missing; forced false in share mode. When false, draft text and
  // unset values are left out of the public API instead (middleware/hideDrafts.ts).
  SHOW_DRAFT_LABELS: z.enum(['true', 'false', '']).optional(),
  /** Response-time promise, e.g. "within 24 hours". Unset: the sentence is left out. */
  RESPONSE_TIME_TEXT: z.string().optional(),
  /** Full Facebook page URL, e.g. https://www.facebook.com/yourpage */
  FACEBOOK_URL: z.string().optional(),
  // Show placeholder (sample) reviews, always labelled. Defaults to true outside production; always off
  // while SHOW_DRAFT_LABELS is off.
  SHOW_SAMPLE_REVIEWS: z.enum(['true', 'false', '']).optional(),
  // Show prices, estimates, deposits and the rate guide on the public site. Off unless set to true:
  // the site then works as a quote-request site (the data stays in the database and the admin).
  SHOW_PRICES: bool,
  // Company registration details for the footer and legal pages. Not confirmed yet: unset shows a
  // visible "to be confirmed" placeholder. The trading name HAKUNA MATATA TANZANIA is confirmed.
  COMPANY_REGISTRATION_NUMBER: z.string().optional(),
  COMPANY_TIN: z.string().optional(),
  TOUR_OPERATOR_LICENCE: z.string().optional(),
  REGISTERED_ADDRESS: z.string().optional(),
  // bcrypt work factor for admin passwords. Tests set a low value for speed; production must stay at 10 or more.
  BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12),
  /** Emergency line for travellers on a trip (not for bookings). */
  EMERGENCY_PHONE: z.string().optional(),
  /** Social handles without @, e.g. hakunamatatatz */
  INSTAGRAM_HANDLE: z.string().optional(),
  YOUTUBE_HANDLE: z.string().optional(),
  // ---- Sharing a preview from this PC (docs/share-with-client.md) ----
  /** Serve the built client (client/dist) from this process too: one origin, one port. Unset in dev. */
  CLIENT_DIST_DIR: z.string().optional(),
  /** Private preview: noindex on every response, robots.txt "Disallow: /". */
  PREVIEW_MODE: bool,
  /** Optional HTTP Basic auth password for the whole site (health endpoint excepted). Off when unset. */
  PREVIEW_PASSWORD: z.string().optional(),
});

export type Env = Omit<z.infer<typeof schema>, 'SHOW_SAMPLE_REVIEWS' | 'SHOW_DRAFT_LABELS'> & { SHOW_SAMPLE_REVIEWS: boolean; SHOW_DRAFT_LABELS: boolean };

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  const { SHOW_SAMPLE_REVIEWS, SHOW_DRAFT_LABELS, ...rest } = parsed.data;
  if (rest.NODE_ENV === 'production' && rest.BCRYPT_COST < 10) {
    throw new Error('Invalid environment configuration:\n  - BCRYPT_COST: must be at least 10 in production');
  }
  const draftLabels = SHOW_DRAFT_LABELS ? SHOW_DRAFT_LABELS === 'true' : rest.NODE_ENV !== 'production';
  return {
    ...rest,
    SHOW_DRAFT_LABELS: draftLabels,
    SHOW_SAMPLE_REVIEWS: draftLabels && (SHOW_SAMPLE_REVIEWS ? SHOW_SAMPLE_REVIEWS === 'true' : rest.NODE_ENV !== 'production'),
  };
}
