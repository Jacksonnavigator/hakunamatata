// /api/admin. Order matters:
//   1. /auth (login is the only route reachable without a session; it has its own CSRF check)
//   2. requireAdmin: everything else returns 401 without a valid session, including unknown paths
//   3. requireSameOrigin: CSRF check on every state-changing request
import { Router } from 'express';
import type { Env } from '../config/env.ts';
import type { Storage } from '../storage/storage.ts';
import { authRouter, type LoginLimits } from './authRoutes.ts';
import { requireAdmin, requireSameOrigin } from './auth.ts';
import { leadsRouter } from './leads.ts';
import { contentRouter } from './content.ts';
import { uploadsRouter } from './uploads.ts';

export function adminRouter(env: Env, storage: Storage, loginLimits: LoginLimits): Router {
  const router = Router();
  router.use((_req, res, next) => {
    res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' });
    next();
  });
  router.use('/auth', authRouter(env, loginLimits));
  router.use(requireAdmin(env), requireSameOrigin(env));
  router.use(leadsRouter());
  router.use(contentRouter());
  router.use('/uploads', uploadsRouter(storage));
  router.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  return router;
}
