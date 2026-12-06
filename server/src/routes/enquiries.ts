import { Router, type RequestHandler } from 'express';
import { prisma } from '../lib/prisma.ts';
import { asyncHandler } from '../lib/http.ts';
import type { Env } from '../config/env.ts';
import { sendAll, type EmailMessage, type Mailer } from '../mail/mailer.ts';
import { formatUsd, renderEmail, type Row } from '../mail/templates.ts';
import { ACCOMMODATION, INTERESTS, budgetOptions, contactSchema, parseIsoDate, planSafariSchema, type Contact, type PlanSafari } from '../shared/forms.ts';
import { estimateRange, type Estimate, type RateRow } from '../shared/estimate.ts';

const labelOf = (list: readonly { value: string; label: string }[], v: string) => list.find((i) => i.value === v)?.label ?? v;
const blankToNull = (s: string | undefined) => (s && s.trim() ? s.trim() : null);

export const ESTIMATE_LABEL = 'Estimate, final quote confirmed by our team';

export async function loadRates(): Promise<RateRow[]> {
  const rows = await prisma.rateSeason.findMany({ select: { category: true, style: true, months: true, pricePerPersonDayUsd: true } });
  return rows.map((r) => ({ ...r, months: r.months as number[] }));
}

/** estimate is undefined in quote mode (prices hidden): no budget amounts and no estimate row. */
function summaryRows(e: PlanSafari, estimate: Estimate | null | undefined): Row[] {
  const quote = estimate === undefined;
  const rows: Row[] = [
    { label: 'Dates', value: `${e.arrivalDate} to ${e.departureDate}` },
    { label: 'Travellers', value: `${e.adults} adult(s), ${e.children} child(ren)` },
    { label: 'Interests', value: e.interests.map((i) => labelOf(INTERESTS, i)).join(', ') },
    { label: 'Budget', value: labelOf(budgetOptions(!quote), e.budget) },
    { label: 'Accommodation', value: labelOf(ACCOMMODATION, e.accommodation) },
  ];
  if (quote) return rows;
  rows.push({
      label: 'Estimated range',
      value: estimate ? `${formatUsd(estimate.lowUsd)} to ${formatUsd(estimate.highUsd)} total (${ESTIMATE_LABEL.toLowerCase()})` : 'Not available',
  });
  return rows;
}

export function planSafariEmails(env: Env, e: PlanSafari, estimate: Estimate | null | undefined): EmailMessage[] {
  const messages: EmailMessage[] = [];
  if (env.OWNER_EMAIL) {
    messages.push({
      to: env.OWNER_EMAIL,
      replyTo: e.email,
      subject: `New Plan My Safari enquiry: ${e.name}`,
      ...renderEmail({
        preheader: `${e.name} · ${e.arrivalDate} · ${e.adults + e.children} travellers`,
        heading: 'New Plan My Safari enquiry',
        intro: ['A new tailor-made trip request was submitted on the website. Reply to this email to answer the traveller directly.'],
        rows: [
          { label: 'Name', value: e.name },
          { label: 'Email', value: e.email },
          { label: 'Phone', value: e.phone ?? '' },
          { label: 'Country', value: e.country ?? '' },
          ...summaryRows(e, estimate),
          { label: 'Message', value: e.message ?? '' },
        ],
      }),
    });
  } else {
    console.warn('[mail] OWNER_EMAIL not set: owner notification skipped');
  }
  messages.push({
    to: e.email,
    subject: 'We have received your safari request',
    ...renderEmail({
      preheader: 'Thank you. Our team will prepare your tailored quote.',
      heading: `Thank you, ${e.name}`,
      intro: [
        'We have received your request to plan a trip in Tanzania. Our team will review it and send you a tailored quote.',
        ...(estimate === undefined
          ? []
          : ['The range below is an estimate based on our seasonal rates. Your final quote will be confirmed by our team.']),
      ],
      rows: summaryRows(e, estimate),
      outro: ['If anything changes, simply reply to this email.'],
    }),
  });
  return messages;
}

export function contactEmails(env: Env, c: Contact): EmailMessage[] {
  const messages: EmailMessage[] = [];
  const subject = c.subject?.trim() || 'General enquiry';
  if (env.OWNER_EMAIL) {
    messages.push({
      to: env.OWNER_EMAIL,
      replyTo: c.email,
      subject: `New contact message: ${subject}`,
      ...renderEmail({
        preheader: `${c.name}: ${subject}`,
        heading: 'New contact form message',
        intro: ['A message was sent from the contact form. Reply to this email to answer directly.'],
        rows: [
          { label: 'Name', value: c.name },
          { label: 'Email', value: c.email },
          { label: 'Phone', value: c.phone ?? '' },
          { label: 'Subject', value: subject },
          { label: 'Message', value: c.message },
        ],
      }),
    });
  } else {
    console.warn('[mail] OWNER_EMAIL not set: owner notification skipped');
  }
  messages.push({
    to: c.email,
    subject: 'We have received your message',
    ...renderEmail({
      preheader: 'Thank you for contacting Hakuna Matata Tanzania.',
      heading: `Thank you, ${c.name}`,
      intro: ['We have received your message and will reply as soon as we can.'],
      rows: [
        { label: 'Subject', value: subject },
        { label: 'Your message', value: c.message },
      ],
      outro: ['If you need to add anything, simply reply to this email.'],
    }),
  });
  return messages;
}

export function enquiriesRouter(env: Env, mailer: Mailer, formLimiter: RequestHandler): Router {
  const router = Router();

  router.post(
    '/plan-safari',
    formLimiter,
    asyncHandler(async (req, res) => {
      const input = planSafariSchema.parse(req.body);
      // Quote mode: no estimate is computed, stored, returned or emailed.
      const estimate = env.SHOW_PRICES ? estimateRange(input, await loadRates()) : undefined;
      const body = env.SHOW_PRICES
        ? { data: { estimate: estimate && { lowUsd: estimate.lowUsd, highUsd: estimate.highUsd, days: estimate.days }, label: ESTIMATE_LABEL } }
        : { data: { received: true } };

      // Honeypot: real users never see this field. Answer exactly like a success, store and send nothing.
      if (input.website) {
        res.status(201).json(body);
        return;
      }

      await prisma.enquiry.create({
        data: {
          type: 'PLAN_MY_SAFARI',
          name: input.name,
          email: input.email,
          phone: blankToNull(input.phone),
          country: blankToNull(input.country),
          arrivalDate: parseIsoDate(input.arrivalDate),
          departureDate: parseIsoDate(input.departureDate),
          adults: input.adults,
          children: input.children,
          interests: input.interests,
          budget: input.budget,
          accommodation: input.accommodation,
          message: blankToNull(input.message),
          estimateLowUsd: estimate?.lowUsd ?? null,
          estimateHighUsd: estimate?.highUsd ?? null,
        },
      });
      await sendAll(mailer, planSafariEmails(env, input, estimate));
      res.status(201).json(body);
    }),
  );

  router.post(
    '/contact',
    formLimiter,
    asyncHandler(async (req, res) => {
      const input = contactSchema.parse(req.body);
      const body = { data: { message: 'Thank you. Your message has been sent and we will reply soon.' } };
      if (input.website) {
        res.status(201).json(body); // honeypot: looks like success, nothing stored or sent
        return;
      }
      await prisma.enquiry.create({
        data: {
          type: 'CONTACT',
          name: input.name,
          email: input.email,
          phone: blankToNull(input.phone),
          message: input.subject?.trim() ? `Subject: ${input.subject.trim()}\n\n${input.message}` : input.message,
          adults: 0,
        },
      });
      await sendAll(mailer, contactEmails(env, input));
      res.status(201).json(body);
    }),
  );

  return router;
}
