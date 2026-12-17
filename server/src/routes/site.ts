// Public contact details and legal pages.
import { Router } from 'express';
import { z } from 'zod';
import type { Env } from '../config/env.ts';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler, cachePublic, notFoundError } from '../lib/http.ts';
import { publicReviewFilter } from './testimonials.ts';

const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

/** Several values in one env var, separated by |, comma or semicolon (e.g. two phone numbers). */
const list = (v: string | undefined) => (clean(v) ?? '').split(/\s*[|,;]\s*/).filter(Boolean);

/** Digits only (wa.me format), or null if unset or implausible. */
export function whatsappDigits(raw: string | undefined): string | null {
  const digits = (raw ?? '').replace(/[^\d]/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** Social handle without a leading @ (letters, digits, dot, underscore, hyphen), or null. */
const handle = (v: string | undefined) => {
  const h = clean(v)?.replace(/^@/, '');
  return h && /^[\w.-]{1,60}$/.test(h) ? h : null;
};

/** Facebook page URL (https, facebook.com or fb.com), or null. */
export function facebookUrl(v: string | undefined): string | null {
  const raw = clean(v);
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && /(^|\.)(facebook\.com|fb\.com)$/.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

const mapLink = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/**
 * Contact details come from env vars. Null means "not set yet": with showDraftLabels the client shows a
 * "to be confirmed" label, otherwise it leaves the line out. Office cities and roles are confirmed brand facts.
 */
export function siteInfo(env: Env) {
  const office = (city: string, role: string, address: string | undefined) => {
    const a = clean(address);
    return { city, role, address: a, mapUrl: a ? mapLink(`${a}, ${city}, Tanzania`) : null };
  };
  return {
    email: clean(env.CONTACT_EMAIL),
    operationsEmail: clean(env.OPERATIONS_EMAIL),
    /** The main number (call tiles, structured data); `phones` lists every number. */
    phone: list(env.CONTACT_PHONE)[0] ?? null,
    phones: list(env.CONTACT_PHONE),
    whatsapp: whatsappDigits(env.WHATSAPP_NUMBER),
    emergencyPhone: list(env.EMERGENCY_PHONE)[0] ?? null,
    emergencyPhones: list(env.EMERGENCY_PHONE),
    instagram: handle(env.INSTAGRAM_HANDLE),
    youtube: handle(env.YOUTUBE_HANDLE),
    facebook: facebookUrl(env.FACEBOOK_URL),
    /** e.g. "within 24 hours"; null = leave the response-time sentence out. */
    responseTime: clean(env.RESPONSE_TIME_TEXT),
    /** Show "to be confirmed" labels and placeholders (development); false in share mode and production. */
    showDraftLabels: env.SHOW_DRAFT_LABELS,
    offices: [
      office('Arusha', 'Headquarters', env.OFFICE_ARUSHA_ADDRESS),
      office('Dar es Salaam', 'Branch office', env.OFFICE_DAR_ADDRESS),
      office('Zanzibar', 'Branch office', env.OFFICE_ZANZIBAR_ADDRESS),
    ],
    showPrices: env.SHOW_PRICES,
    company: {
      // Official trading name, confirmed by the client.
      tradingName: 'HAKUNA MATATA TANZANIA',
      // Registered company name, from the client's contact sheet (December 2026).
      legalName: 'HAKUNA MATATA TANZANIA LIMITED',
      registrationNumber: clean(env.COMPANY_REGISTRATION_NUMBER),
      tin: clean(env.COMPANY_TIN),
      licence: clean(env.TOUR_OPERATOR_LICENCE),
      registeredAddress: clean(env.REGISTERED_ADDRESS),
    },
  };
}

export function siteRouter(env: Env): Router {
  const router = Router();
  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      // Reviews the public site would show; 0 = no reviews section and no Reviews link anywhere.
      const reviewCount = await prisma.testimonial.count({ where: publicReviewFilter(env) });
      cachePublic(res);
      res.json({ data: { ...siteInfo(env), reviewCount } });
    }),
  );
  return router;
}

export const LEGAL_SLUGS = ['privacy', 'terms', 'cancellation-policy'] as const;
const legalParams = z.object({ slug: z.enum(LEGAL_SLUGS, { error: 'Unknown page' }) });

export const legalRouter = Router();

legalRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const parsed = legalParams.safeParse(req.params);
    if (!parsed.success) throw notFoundError('Page');
    const page = await prisma.page.findFirst({
      where: { slug: parsed.data.slug, published: true },
      select: { slug: true, title: true, metaDescription: true, body: true, updatedAt: true },
    });
    if (!page) throw notFoundError('Page');
    cachePublic(res);
    res.json({ data: page });
  }),
);
