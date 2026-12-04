// Admin session: a short-lived JWT in an httpOnly, SameSite=Strict cookie (Secure in production).
// The token carries a fingerprint of the current password hash, so changing the password
// invalidates every other session.
import { createHash } from 'node:crypto';
import type { CookieOptions, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.ts';
import type { Env } from '../config/env.ts';

export const SESSION_COOKIE = 'hmt_admin';
export const SESSION_TTL_SECONDS = 2 * 60 * 60; // 2 hours

export interface AdminSession {
  id: string;
  email: string;
  name: string;
}

declare module 'express-serve-static-core' {
  interface Locals {
    admin?: AdminSession;
  }
}

export const passwordFingerprint = (passwordHash: string): string =>
  createHash('sha256').update(passwordHash).digest('base64url').slice(0, 16);

export function cookieOptions(env: Env): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/admin',
    maxAge: SESSION_TTL_SECONDS * 1000,
  };
}

export function issueSession(res: Response, env: Env, admin: { id: string; passwordHash: string }): void {
  const token = jwt.sign({ pv: passwordFingerprint(admin.passwordHash) }, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: admin.id,
    expiresIn: SESSION_TTL_SECONDS,
    audience: 'hmt-admin',
  });
  res.cookie(SESSION_COOKIE, token, cookieOptions(env));
}

export function clearSession(res: Response, env: Env): void {
  const opts: Partial<ReturnType<typeof cookieOptions>> = { ...cookieOptions(env) };
  delete opts.maxAge;
  res.clearCookie(SESSION_COOKIE, opts);
}

/** 401 unless the request carries a valid, current session. */
export function requireAdmin(env: Env): RequestHandler {
  return (req, res, next) => {
    const unauthorized = () => {
      clearSession(res, env);
      res.status(401).json({ error: 'Not signed in' });
    };
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (typeof token !== 'string' || token.length > 2000) return unauthorized();
    let payload: jwt.JwtPayload;
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], audience: 'hmt-admin' });
      if (typeof decoded === 'string' || !decoded.sub) return unauthorized();
      payload = decoded;
    } catch {
      return unauthorized();
    }
    prisma.adminUser
      .findUnique({ where: { id: payload.sub } })
      .then((admin) => {
        if (!admin || payload.pv !== passwordFingerprint(admin.passwordHash)) return unauthorized();
        res.locals.admin = { id: admin.id, email: admin.email, name: admin.name };
        next();
      })
      .catch(next);
  };
}

/**
 * CSRF defence for state-changing admin requests. Two layers:
 *  1. The session cookie is SameSite=Strict, so browsers never attach it to cross-site requests.
 *  2. Every non-GET/HEAD/OPTIONS request must carry an Origin (or, failing that, a Referer) that
 *     exactly matches CLIENT_ORIGIN. Requests with neither are rejected.
 */
export function requireSameOrigin(env: Env): RequestHandler {
  const allowed = new URL(env.CLIENT_ORIGIN).origin;
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.get('origin');
    let source: string | null = null;
    if (origin) source = origin;
    else {
      const referer = req.get('referer');
      if (referer) {
        try {
          source = new URL(referer).origin;
        } catch {
          source = null;
        }
      }
    }
    if (source !== allowed) {
      res.status(403).json({ error: 'Request origin not allowed' });
      return;
    }
    next();
  };
}
