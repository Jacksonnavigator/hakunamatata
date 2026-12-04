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
  // Deposit bank-transfer details. Unset values show a visible placeholder.
  BANK_ACCOUNT_NAME: z.string().optional(),
  BANK_NAME: z.string().optional(),
  BANK_ACCOUNT_NUMBER: z.string().optional(),
  BANK_SWIFT: z.string().optional(),
  BANK_BRANCH: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return parsed.data;
}
