import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { HttpError } from '../middleware/errors.ts';

/** Forwards rejected promises to the Express error handler (Express 4 does not do this itself). */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

/** URL slugs: lowercase letters, digits and single hyphens. */
export const slug = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug');

export const slugParams = z.object({ slug });

/** Sets public cache headers for read-only content. */
export function cachePublic(res: Response, seconds = 60): void {
  res.set('Cache-Control', `public, max-age=${seconds}`);
}

export function notFoundError(what: string): HttpError {
  return new HttpError(404, `${what} not found`);
}
