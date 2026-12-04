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
import { errorHandler, notFound } from './middleware/errors.ts';

export function createApp(env: Env): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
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

  app.use('/api/health', healthRouter);
  app.use('/api/tours', toursRouter);
  app.use('/api/parks', parksRouter);
  app.use('/api/kilimanjaro', kilimanjaroRouter);
  app.use('/api/testimonials', testimonialsRouter);
  app.use('/api/pages', pagesRouter);

  app.use('/api', notFound);
  app.use(errorHandler);

  return app;
}
