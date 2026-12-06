import { randomInt } from 'node:crypto';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import { HttpError } from '../middleware/errors.ts';
import type { Env } from '../config/env.ts';
import { sendAll, type EmailMessage, type Mailer } from '../mail/mailer.ts';
import { formatUsd, renderEmail, type Row } from '../mail/templates.ts';
import type { Payments } from '../payments/providers.ts';
import { BOOKING_REFERENCE, bookingSchema, parseIsoDate, type Booking } from '../shared/forms.ts';
import { PRICING, bookingTotals } from '../shared/estimate.ts';

const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newReference = (): string =>
  `HMT-${Array.from({ length: 10 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join('')}`;

const referenceParams = z.object({ reference: z.string().regex(BOOKING_REFERENCE, 'Invalid reference') });
const blankToNull = (s: string | undefined) => (s && s.trim() ? s.trim() : null);

interface Created {
  reference: string;
  tourTitle: string;
  /** Null in quote mode (prices hidden). */
  totalUsd: number | null;
  depositUsd: number | null;
}

function bookingEmails(env: Env, b: Booking, c: Created): EmailMessage[] {
  // Quote mode: no amounts, deposits or payment wording anywhere in the emails.
  const quote = c.totalUsd === null || c.depositUsd === null;
  const depositUrl = `${env.SITE_URL.replace(/\/$/, '')}/book/confirmation/${c.reference}`;
  const rows: Row[] = [
    { label: 'Reference', value: c.reference },
    { label: 'Trip', value: c.tourTitle },
    { label: 'Start date', value: b.startDate },
    { label: 'Travellers', value: `${b.adults} adult(s), ${b.children} child(ren)` },
  ];
  if (!quote) {
    rows.push(
      { label: 'Estimated total', value: `${formatUsd(c.totalUsd as number)} (estimate, final quote confirmed by our team)` },
      { label: `Deposit (${PRICING.depositPercent}%)`, value: formatUsd(c.depositUsd as number) },
    );
  }
  const messages: EmailMessage[] = [];
  if (env.OWNER_EMAIL) {
    messages.push({
      to: env.OWNER_EMAIL,
      replyTo: b.email,
      subject: `New ${quote ? 'quote' : 'booking'} request ${c.reference}: ${c.tourTitle}`,
      ...renderEmail({
        preheader: `${b.name} · ${c.tourTitle} · ${b.startDate}`,
        heading: quote ? 'New quote request' : 'New booking request',
        intro: [
          quote
            ? 'A quote request was submitted on the website. Check availability and reply with a tailored quote.'
            : 'A booking request was submitted on the website. Confirm availability with the traveller before taking a deposit.',
        ],
        rows: [
          ...rows,
          { label: 'Name', value: b.name },
          { label: 'Email', value: b.email },
          { label: 'Phone', value: b.phone ?? '' },
          { label: 'Country', value: b.country ?? '' },
          { label: 'Message', value: b.message ?? '' },
        ],
      }),
    });
  } else {
    console.warn('[mail] OWNER_EMAIL not set: owner notification skipped');
  }
  messages.push({
    to: b.email,
    subject: `Your ${quote ? 'quote' : 'booking'} request ${c.reference}`,
    ...renderEmail({
      preheader: `We have received your request for ${c.tourTitle}.`,
      heading: `Thank you, ${b.name}`,
      intro: quote
        ? [`We have received your quote request for ${c.tourTitle}. Our team will check availability and reply with a tailored quote.`]
        : [
            `We have received your booking request for ${c.tourTitle}. Our team will confirm availability and your final price.`,
            'Please do not pay a deposit until we have confirmed your booking by email.',
          ],
      rows,
      link: { href: depositUrl, label: quote ? 'View your quote request' : 'View your booking and deposit instructions' },
    }),
  });
  return messages;
}

export function bookingsRouter(env: Env, mailer: Mailer, payments: Payments, formLimiter: RequestHandler): Router {
  const router = Router();

  router.post(
    '/',
    formLimiter,
    asyncHandler(async (req, res) => {
      const input = bookingSchema.parse(req.body);
      const tour = await prisma.tour.findFirst({
        where: { slug: input.tourSlug, published: true },
        select: { id: true, title: true, fromPriceUsd: true },
      });
      if (!tour) throw new HttpError(400, 'Please choose a trip from the list');
      // Quote mode stores no totals: the team replies with a tailored quote.
      const { totalUsd, depositUsd } = env.SHOW_PRICES
        ? bookingTotals(tour.fromPriceUsd, input.adults, input.children)
        : { totalUsd: null, depositUsd: null };
      const reference = newReference();

      // Honeypot: respond like a success with a reference that does not exist; store and send nothing.
      if (input.website) {
        res.status(201).json({ data: { reference } });
        return;
      }

      await prisma.booking.create({
        data: {
          reference,
          tourId: tour.id,
          tourTitle: tour.title,
          startDate: parseIsoDate(input.startDate) as Date,
          adults: input.adults,
          children: input.children,
          name: input.name,
          email: input.email,
          phone: blankToNull(input.phone),
          country: blankToNull(input.country),
          message: blankToNull(input.message),
          totalEstimateUsd: totalUsd,
          depositUsd,
          paymentProvider: payments.card?.id ?? payments.bank.id,
        },
      });
      await sendAll(mailer, bookingEmails(env, input, { reference, tourTitle: tour.title, totalUsd, depositUsd }));
      res.status(201).json({ data: { reference } });
    }),
  );

  // Deposit-instructions page data. The reference is unguessable; no personal details are returned.
  router.get(
    '/:reference',
    asyncHandler(async (req, res) => {
      const { reference } = referenceParams.parse(req.params);
      const booking = await prisma.booking.findUnique({
        where: { reference },
        select: {
          reference: true,
          tourTitle: true,
          startDate: true,
          adults: true,
          children: true,
          totalEstimateUsd: true,
          depositUsd: true,
          status: true,
          tour: { select: { slug: true } },
        },
      });
      if (!booking) throw new HttpError(404, 'Booking not found');
      res.set('Cache-Control', 'no-store');
      if (!env.SHOW_PRICES || booking.depositUsd === null) {
        // Quote request: no totals, deposit or bank details.
        const { reference: ref, tourTitle, adults, children, status, tour } = booking;
        res.json({ data: { reference: ref, tourTitle, adults, children, status, tour, startDate: booking.startDate.toISOString().slice(0, 10), quoteRequest: true } });
        return;
      }
      const bank = await payments.bank.depositMethod({
        reference,
        tourTitle: booking.tourTitle,
        depositUsd: booking.depositUsd,
        customerEmail: '',
        returnUrl: '',
      });
      res.json({
        data: {
          ...booking,
          quoteRequest: false,
          startDate: booking.startDate.toISOString().slice(0, 10),
          depositPercent: PRICING.depositPercent,
          bankTransfer: bank,
          cardPayments: payments.card !== null,
        },
      });
    }),
  );

  // Card checkout (Stripe test mode). 404 while card payments are disabled (the default).
  router.post(
    '/:reference/checkout',
    formLimiter,
    asyncHandler(async (req, res) => {
      const { reference } = referenceParams.parse(req.params);
      if (!payments.card || !env.SHOW_PRICES) throw new HttpError(404, 'Card payments are not available');
      const booking = await prisma.booking.findUnique({ where: { reference } });
      if (!booking) throw new HttpError(404, 'Booking not found');
      if (booking.depositUsd === null) throw new HttpError(404, 'Card payments are not available');
      const method = await payments.card.depositMethod({
        reference,
        tourTitle: booking.tourTitle,
        depositUsd: booking.depositUsd,
        customerEmail: booking.email,
        returnUrl: `${env.SITE_URL.replace(/\/$/, '')}/book/confirmation/${reference}`,
      });
      if (method.kind !== 'redirect') throw new HttpError(500, 'Unexpected payment method');
      res.json({ data: { url: method.url } });
    }),
  );

  return router;
}
