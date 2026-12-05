// Newsletter signup with explicit consent, duplicate-safe, confirmation email and token unsubscribe.
import { randomBytes } from 'node:crypto';
import { Router, type RequestHandler } from 'express';
import type { Env } from '../config/env.ts';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import { sendAll, type EmailMessage, type Mailer } from '../mail/mailer.ts';
import { renderEmail } from '../mail/templates.ts';
import { newsletterSchema, unsubscribeSchema } from '../shared/forms.ts';

/** 32 random bytes, base64url: 43 characters, matches UNSUBSCRIBE_TOKEN. */
export const newToken = () => randomBytes(32).toString('base64url');

export const SUBSCRIBED_MESSAGE = 'Thank you. Please check your inbox for a confirmation email.';

export function unsubscribeUrl(env: Env, token: string): string {
  return `${env.SITE_URL.replace(/\/$/, '')}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function confirmationEmail(env: Env, email: string, token: string): EmailMessage {
  const url = unsubscribeUrl(env, token);
  return {
    to: email,
    subject: 'You are subscribed to Hakuna Matata Tanzania news',
    headers: { 'List-Unsubscribe': `<${url}>` },
    ...renderEmail({
      preheader: 'Thanks for subscribing. Unsubscribe any time.',
      heading: 'Thanks for subscribing',
      intro: [
        'You will receive occasional emails from Hakuna Matata Tanzania with safari news, travel tips and offers.',
        'If you did not sign up, or change your mind, use the link below to unsubscribe at any time.',
      ],
      rows: [],
      link: { href: url, label: 'Unsubscribe' },
    }),
  };
}

export function newsletterRouter(env: Env, mailer: Mailer, formLimiter: RequestHandler): Router {
  const router = Router();

  router.post(
    '/subscribe',
    formLimiter,
    asyncHandler(async (req, res) => {
      const input = newsletterSchema.parse(req.body);
      // Same response for new, existing and honeypot submissions: no signal about who is subscribed.
      const ok = () => res.status(201).json({ data: { message: SUBSCRIBED_MESSAGE } });
      if (input.website) return ok();

      const email = input.email.trim().toLowerCase();
      const existing = await prisma.subscriber.findUnique({ where: { email } });
      if (existing && !existing.unsubscribedAt) return ok(); // already subscribed: no second row, no repeat email

      const token = newToken();
      if (existing) {
        await prisma.subscriber.update({ where: { email }, data: { unsubscribeToken: token, consentAt: new Date(), unsubscribedAt: null } });
      } else {
        try {
          await prisma.subscriber.create({ data: { email, unsubscribeToken: token, consentAt: new Date() } });
        } catch (err) {
          // Two simultaneous signups for the same address: the unique index keeps one row.
          if ((err as { code?: string }).code === 'P2002') return ok();
          throw err;
        }
      }
      await sendAll(mailer, [confirmationEmail(env, email, token)]);
      return ok();
    }),
  );

  router.post(
    '/unsubscribe',
    formLimiter,
    asyncHandler(async (req, res) => {
      const { token } = unsubscribeSchema.parse(req.body);
      const sub = await prisma.subscriber.findUnique({ where: { unsubscribeToken: token } });
      if (!sub) throw new HttpError(404, 'This unsubscribe link is not valid. It may be incomplete or out of date.');
      if (!sub.unsubscribedAt) await prisma.subscriber.update({ where: { id: sub.id }, data: { unsubscribedAt: new Date() } });
      res.json({ data: { message: 'You have been unsubscribed. You will not receive further newsletter emails.' } });
    }),
  );

  return router;
}
