// Private preview shared from this PC through a tunnel (docs/share-with-client.md).
//  - PREVIEW_MODE: every response says noindex, nofollow, and robots.txt disallows everything.
//  - PREVIEW_PASSWORD: HTTP Basic auth on everything except the health endpoint (any user name).
import { createHash, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import type { Env } from '../config/env.ts';

const HEALTH_PATH = '/api/health';

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();

/** Constant-time comparison (hashing first makes both sides the same length). */
export function samePassword(given: string, expected: string): boolean {
  return timingSafeEqual(digest(given), digest(expected));
}

/** The password from an "Authorization: Basic base64(user:password)" header, or null. */
function basicPassword(header: string | undefined): string | null {
  if (!header?.startsWith('Basic ')) return null;
  const decoded = Buffer.from(header.slice(6).trim(), 'base64').toString('utf8');
  const colon = decoded.indexOf(':');
  return colon === -1 ? null : decoded.slice(colon + 1);
}

export function previewGuard(env: Env): RequestHandler {
  const password = env.PREVIEW_PASSWORD || undefined;
  return (req, res, next) => {
    if (env.PREVIEW_MODE) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (password && req.path !== HEALTH_PATH && !req.path.startsWith(`${HEALTH_PATH}/`)) {
      const given = basicPassword(req.get('authorization'));
      if (given === null || !samePassword(given, password)) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Hakuna Matata Tanzania preview", charset="UTF-8"');
        res.status(401).type('text/plain').send('This preview is private. Enter the password you were given.');
        return;
      }
    }
    if (env.PREVIEW_MODE && req.path === '/robots.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
      res.setHeader('Cache-Control', 'no-cache');
      res.type('text/plain').send('User-agent: *\nDisallow: /\n');
      return;
    }
    next();
  };
}
