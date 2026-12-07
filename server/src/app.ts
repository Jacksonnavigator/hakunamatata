import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import type { Env } from './config/env.ts';
import { healthRouter } from './routes/health.ts';
import { toursRouter } from './routes/tours.ts';
import { parksRouter } from './routes/parks.ts';
import { kilimanjaroRouter } from './routes/kilimanjaro.ts';
import { testimonialsRouter } from './routes/testimonials.ts';
import { pagesRouter } from './routes/pages.ts';
import { ratesRouter } from './routes/rates.ts';
import { enquiriesRouter } from './routes/enquiries.ts';
import { bookingsRouter } from './routes/bookings.ts';
import { blogRouter } from './routes/blog.ts';
import { legalRouter, siteRouter } from './routes/site.ts';
import { searchRouter } from './routes/search.ts';
import { newsletterRouter } from './routes/newsletter.ts';
import { seoRouter } from './routes/seo.ts';
import { errorHandler, notFound } from './middleware/errors.ts';
import { hidePrices } from './middleware/hidePrices.ts';
import { hideDrafts } from './middleware/hideDrafts.ts';
import { createMailer, type Mailer } from './mail/mailer.ts';
import { createPayments, type Payments } from './payments/providers.ts';
import { adminRouter } from './admin/router.ts';
import type { LoginLimits } from './admin/authRoutes.ts';
import { serveUploads } from './admin/uploads.ts';
import { localDiskStorage, type Storage } from './storage/storage.ts';
import { previewGuard } from './middleware/preview.ts';
import { serveClient } from './static/serveClient.ts';

export interface AppDeps {
  mailer?: Mailer;
  payments?: Payments;
  /** Overrides FORM_RATE_LIMIT (submissions per IP per 15 minutes). */
  formRateLimit?: number;
  storage?: Storage;
  /** Failed admin sign-ins allowed per 15 minutes. */
  loginLimits?: LoginLimits;
}

export function createApp(env: Env, deps: AppDeps = {}): Express {
  const app = express();
  const mailer = deps.mailer ?? createMailer(env);
  const payments = deps.payments ?? createPayments(env);
  const storage = deps.storage ?? localDiskStorage(env.UPLOAD_DIR);

  app.disable('x-powered-by');
  // One proxy hop (a hosting load balancer, or the ngrok agent when sharing a preview): client IPs for
  // rate limits come from X-Forwarded-For and req.secure from X-Forwarded-Proto.
  app.set('trust proxy', 1);
  // PREVIEW_MODE / PREVIEW_PASSWORD: noindex everywhere and an optional password on the whole site.
  app.use(previewGuard(env));
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      // Production: 300 per IP per 15 minutes. Higher in dev/test so local QA crawls are not throttled.
      limit: env.API_RATE_LIMIT ?? (env.NODE_ENV === 'production' ? 300 : env.NODE_ENV === 'test' ? 10_000 : 5_000),
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      // The admin API has its own login limits and requires a session for everything else.
      skip: (req) => req.path.startsWith('/admin/'),
    }),
  );

  // Stricter per-IP limit for form submissions (one store per app instance).
  const formLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: deps.formRateLimit ?? env.FORM_RATE_LIMIT,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many submissions. Please wait a few minutes and try again.' },
  });

  // While SHOW_PRICES is off, strip price fields from every public JSON response (admin excluded).
  app.use('/api', hidePrices(env));
app.use('/api', hideDrafts(env));

  app.use('/api/health', healthRouter);
  app.use('/api/tours', toursRouter);
  app.use('/api/parks', parksRouter);
  app.use('/api/kilimanjaro', kilimanjaroRouter(env));
  app.use('/api/testimonials', testimonialsRouter(env));
  app.use('/api/pages', pagesRouter(env));
  // The rate guide is not public while prices are hidden; the data and code stay for SHOW_PRICES=true.
  if (env.SHOW_PRICES) app.use('/api/rates', ratesRouter);
  app.use('/api/enquiries', enquiriesRouter(env, mailer, formLimiter));
  app.use('/api/bookings', bookingsRouter(env, mailer, payments, formLimiter));
  app.use('/api/blog', blogRouter);
  app.use('/api/legal', legalRouter);
  app.use('/api/site', siteRouter(env));
  app.use('/api/search', searchRouter);
  app.use('/api/seo', seoRouter(env));
  app.use('/api/newsletter', newsletterRouter(env, mailer, formLimiter));
  app.use('/api/admin', adminRouter(env, storage, deps.loginLimits ?? { perIp: 20, perEmail: 5 }));
  app.use('/uploads', serveUploads(env.UPLOAD_DIR));
  // Single-origin mode (npm run share): the prerendered client from this process too.
  if (env.CLIENT_DIST_DIR) app.use(serveClient(env.CLIENT_DIST_DIR));

  app.use('/api', notFound);
  app.use(errorHandler);

  return app;
}
