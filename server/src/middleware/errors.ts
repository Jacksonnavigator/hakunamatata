import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError, z } from 'zod';

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found' });
};

/** body-parser errors carry a `type` and an HTTP status. */
const isBodyParserError = (err: unknown): err is { type: string; status: number } =>
  typeof err === 'object' && err !== null && 'type' in err && 'status' in err && typeof (err as { status: unknown }).status === 'number';

// Responses never include stack traces or internal messages; unexpected errors are logged server-side only.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Validation failed', issues: z.flattenError(err) });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (isBodyParserError(err)) {
    if (err.type === 'entity.parse.failed') res.status(400).json({ error: 'Malformed JSON' });
    else if (err.type === 'entity.too.large') res.status(413).json({ error: 'Request too large' });
    else res.status(err.status >= 400 && err.status < 500 ? err.status : 400).json({ error: 'Bad request' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
