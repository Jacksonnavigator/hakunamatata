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

/**
 * Public content may be cached but must be revalidated (ETag) on every use, so admin edits show on
 * the next page load without a restart.
 */
export function cachePublic(res: Response): void {
  res.set('Cache-Control', 'public, no-cache');
}

export function notFoundError(what: string): HttpError {
  return new HttpError(404, `${what} not found`);
}
