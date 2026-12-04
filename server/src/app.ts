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
import { errorHandler, notFound } from './middleware/errors.ts';
import { createMailer, type Mailer } from './mail/mailer.ts';
import { createPayments, type Payments } from './payments/providers.ts';

export interface AppDeps {
  mailer?: Mailer;
  payments?: Payments;
  /** Overrides FORM_RATE_LIMIT (submissions per IP per 15 minutes). */
  formRateLimit?: number;
}

export function createApp(env: Env, deps: AppDeps = {}): Express {
  const app = express();
  const mailer = deps.mailer ?? createMailer(env);
  const payments = deps.payments ?? createPayments(env);

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: env.NODE_ENV === 'test' ? 10_000 : 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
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

  app.use('/api/health', healthRouter);
  app.use('/api/tours', toursRouter);
  app.use('/api/parks', parksRouter);
  app.use('/api/kilimanjaro', kilimanjaroRouter);
  app.use('/api/testimonials', testimonialsRouter);
  app.use('/api/pages', pagesRouter);
  app.use('/api/rates', ratesRouter);
  app.use('/api/enquiries', enquiriesRouter(env, mailer, formLimiter));
  app.use('/api/bookings', bookingsRouter(env, mailer, payments, formLimiter));

  app.use('/api', notFound);
  app.use(errorHandler);

  return app;
}
