import { Router, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import type { Env } from '../config/env.ts';
import { changePasswordSchema, loginSchema } from '../shared/admin.ts';
import { clearSession, issueSession, requireAdmin, requireSameOrigin } from './auth.ts';

export interface LoginLimits {
  /** failed attempts per IP per 15 minutes */
  perIp: number;
  /** failed attempts per email per 15 minutes */
  perEmail: number;
}

const GENERIC_LOGIN_ERROR = 'Incorrect email or password';
const TOO_MANY = { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' };

// Compared against when the email is unknown, so both paths cost one bcrypt comparison.
let dummyHash: Promise<string> | null = null;
const getDummyHash = (cost: number) => (dummyHash ??= bcrypt.hash('not-a-real-password-placeholder', cost));

export function authRouter(env: Env, limits: LoginLimits): Router {
  const router = Router();
  const sameOrigin = requireSameOrigin(env);
  const session = requireAdmin(env);

  const ipLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: limits.perIp,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: TOO_MANY,
  });
  const emailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: limits.perEmail,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: TOO_MANY,
    keyGenerator: (req) => {
      const email: unknown = req.body?.email;
      return `email:${typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : ''}`;
    },
  });

  router.post(
    '/login',
    sameOrigin,
    ipLimiter,
    emailLimiter,
    asyncHandler(async (req, res) => {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(401, GENERIC_LOGIN_ERROR);
      const { email, password } = parsed.data;
      const admin = await prisma.adminUser.findUnique({ where: { email } });
      const ok = await bcrypt.compare(password, admin?.passwordHash ?? (await getDummyHash(env.BCRYPT_COST)));
      if (!admin || !ok) throw new HttpError(401, GENERIC_LOGIN_ERROR);
      issueSession(res, env, admin);
      res.json({ data: { email: admin.email, name: admin.name } });
    }),
  );

  const authed: RequestHandler[] = [session, sameOrigin];

  router.get('/me', ...authed, (_req, res) => {
    res.json({ data: res.locals.admin });
  });

  router.post('/logout', ...authed, (_req, res) => {
    clearSession(res, env);
    res.status(204).end();
  });

  router.post(
    '/password',
    ...authed,
    asyncHandler(async (req, res) => {
      const input = changePasswordSchema.parse(req.body);
      const admin = await prisma.adminUser.findUniqueOrThrow({ where: { id: res.locals.admin!.id } });
      if (!(await bcrypt.compare(input.currentPassword, admin.passwordHash))) {
        res.status(400).json({ error: 'Validation failed', issues: { formErrors: [], fieldErrors: { currentPassword: ['Current password is incorrect'] } } });
        return;
      }
      const passwordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_COST);
      const updated = await prisma.adminUser.update({ where: { id: admin.id }, data: { passwordHash } });
      // New fingerprint: all other sessions are now invalid; this one is re-issued.
      issueSession(res, env, updated);
      res.json({ data: { changed: true } });
    }),
  );

  return router;
}
