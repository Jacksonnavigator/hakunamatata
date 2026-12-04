import { describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { api, appWithMailbox } from './helpers.ts';
import { stripeTestProvider } from '../src/payments/providers.ts';
import { loadEnv } from '../src/config/env.ts';

const prisma = new PrismaClient();
const uniqueEmail = (tag: string) => `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

const validPlan = (email = uniqueEmail('plan')) => ({
  arrivalDate: '2027-08-01',
  departureDate: '2027-08-06',
  adults: 2,
  children: 0,
  interests: ['SAFARI'],
  budget: '2000_4000',
  accommodation: 'MIDRANGE',
  name: 'Asha Traveller',
  email,
  phone: '+44 20 7946 0000',
  country: 'United Kingdom',
  message: 'We would love to see the migration.',
  website: '',
});

const validBooking = (email = uniqueEmail('book')) => ({
  tourSlug: 'serengeti-6-day-safari',
  startDate: '2027-09-10',
  adults: 2,
  children: 1,
  name: 'Juma Guest',
  email,
  phone: '',
  country: 'Kenya',
  message: '',
  website: '',
});

describe('GET /api/rates', () => {
  it('returns all 36 rate rows marked unconfirmed (indicative)', async () => {
    const res = await api().get('/api/rates');
    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ count: 36, allConfirmed: false });
    expect(res.body.data[0]).toMatchObject({ category: 'SAFARI', style: 'BUDGET', level: 'LOW', confirmed: false });
  });

  it('filters by category and validates it', async () => {
    const res = await api().get('/api/rates?category=ZANZIBAR');
    expect(res.body.meta.count).toBe(9);
    expect((await api().get('/api/rates?category=CRUISE')).status).toBe(400);
  });
});

describe('POST /api/enquiries/plan-safari', () => {
  it('valid submit: saves the enquiry with the server-computed estimate and sends both emails', async () => {
    const { api: post, sent } = appWithMailbox();
    const body = validPlan();
    const res = await post().post('/api/enquiries/plan-safari').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({
      estimate: { lowUsd: 5830, highUsd: 7460, days: 6 },
      label: 'Estimate, final quote confirmed by our team',
    });

    const saved = await prisma.enquiry.findFirst({ where: { email: body.email } });
    expect(saved).toMatchObject({ type: 'PLAN_MY_SAFARI', status: 'NEW', adults: 2, estimateLowUsd: 5830, estimateHighUsd: 7460, budget: '2000_4000' });
    expect(saved?.interests).toEqual(['SAFARI']);

    expect(sent.map((m) => m.to)).toEqual(['owner@example.test', body.email]);
    const [owner, customer] = sent;
    expect(owner?.replyTo).toBe(body.email);
    expect(owner?.text).toContain('Asha Traveller');
    expect(customer?.subject).toBe('We have received your safari request');
    expect(customer?.html).toContain('<html lang="en">');
    expect(customer?.text).toContain('US$5,830 to US$7,460');
    expect(customer?.text.toLowerCase()).toContain('final quote confirmed by our team');
  });

  it('ignores a client-supplied estimate', async () => {
    const { api: post } = appWithMailbox();
    const body = { ...validPlan(), estimateLowUsd: 1, estimateHighUsd: 2 };
    await post().post('/api/enquiries/plan-safari').send(body);
    const saved = await prisma.enquiry.findFirst({ where: { email: body.email } });
    expect(saved?.estimateLowUsd).toBe(5830);
  });

  it.each([
    ['missing name', { name: '' }],
    ['bad email', { email: 'not-an-email' }],
    ['departure before arrival', { departureDate: '2027-07-01' }],
    ['trip longer than 60 days', { departureDate: '2027-12-01' }],
    ['arrival in the past', { arrivalDate: '2020-01-01', departureDate: '2020-01-05' }],
    ['impossible date', { arrivalDate: '2027-02-30' }],
    ['no interests', { interests: [] }],
    ['unknown interest', { interests: ['SKYDIVING'] }],
    ['zero adults', { adults: 0 }],
    ['too many travellers', { adults: 21 }],
    ['string number', { adults: '2' }],
    ['unknown accommodation', { accommodation: 'PALACE' }],
    ['message over limit', { message: 'x'.repeat(2001) }],
    ['name over limit', { name: 'x'.repeat(101) }],
    ['phone with letters', { phone: 'call me' }],
    ['oversized honeypot', { website: 'x'.repeat(201) }],
  ])('invalid input (%s) -> 400, nothing saved, no email', async (_label, override) => {
    const { api: post, sent } = appWithMailbox();
    const body = { ...validPlan(), ...override };
    const res = await post().post('/api/enquiries/plan-safari').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(sent).toHaveLength(0);
    if (typeof body.email === 'string') expect(await prisma.enquiry.count({ where: { email: body.email } })).toBe(0);
  });

  it('honeypot: a filled hidden field looks like success but saves nothing and sends nothing', async () => {
    const { api: post, sent } = appWithMailbox();
    const body = { ...validPlan(), website: 'https://spam.example' };
    const res = await post().post('/api/enquiries/plan-safari').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.label).toBe('Estimate, final quote confirmed by our team');
    expect(await prisma.enquiry.count({ where: { email: body.email } })).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('rate limit: returns 429 after the per-IP limit', async () => {
    const { api: post } = appWithMailbox({ formRateLimit: 2 });
    expect((await post().post('/api/enquiries/plan-safari').send(validPlan())).status).toBe(201);
    expect((await post().post('/api/enquiries/plan-safari').send(validPlan())).status).toBe(201);
    const blocked = await post().post('/api/enquiries/plan-safari').send(validPlan());
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: 'Too many submissions. Please wait a few minutes and try again.' });
  });

  it('still saves the enquiry when sending email fails', async () => {
    const { createApp } = await import('../src/app.ts');
    const request = (await import('supertest')).default;
    const failing = createApp(loadEnv(), { formRateLimit: 1000, mailer: { send: async () => { throw new Error('SMTP down'); } } });
    const body = validPlan();
    const res = await request(failing).post('/api/enquiries/plan-safari').send(body);
    expect(res.status).toBe(201);
    expect(await prisma.enquiry.count({ where: { email: body.email } })).toBe(1);
  });

  it('skips the owner email (but not the customer email) when OWNER_EMAIL is unset', async () => {
    const { api: post, sent } = appWithMailbox({}, { OWNER_EMAIL: undefined });
    const body = validPlan();
    await post().post('/api/enquiries/plan-safari').send(body);
    expect(sent.map((m) => m.to)).toEqual([body.email]);
  });

  it('escapes user input in HTML emails', async () => {
    const { api: post, sent } = appWithMailbox();
    await post().post('/api/enquiries/plan-safari').send({ ...validPlan(), name: '<script>alert(1)</script>' });
    for (const m of sent) {
      expect(m.html).not.toContain('<script>');
      expect(m.html).toContain('&lt;script&gt;');
    }
  });
});

describe('POST /api/bookings and GET /api/bookings/:reference', () => {
  it('valid submit: creates a booking with totals, sends both emails, and serves deposit instructions', async () => {
    const { api: req, sent } = appWithMailbox();
    const body = validBooking();
    const res = await req().post('/api/bookings').send(body);
    expect(res.status).toBe(201);
    const { reference } = res.body.data;
    expect(reference).toMatch(/^HMT-[A-HJKMNP-Z2-9]{10}$/);

    const saved = await prisma.booking.findUnique({ where: { reference } });
    // 3,850 x (2 + 1 x 0.5) = 9,625 ; 30% deposit = 2,888
    expect(saved).toMatchObject({ tourTitle: '6-Day Serengeti Safari', adults: 2, children: 1, totalEstimateUsd: 9625, depositUsd: 2888, status: 'NEW', paymentProvider: 'bank_transfer', phone: null });

    expect(sent.map((m) => m.to)).toEqual(['owner@example.test', body.email]);
    expect(sent[1]?.text).toContain(`http://localhost:5173/book/confirmation/${reference}`);

    const page = await req().get(`/api/bookings/${reference}`);
    expect(page.status).toBe(200);
    expect(page.headers['cache-control']).toBe('no-store');
    expect(page.body.data).toMatchObject({ reference, depositUsd: 2888, depositPercent: 30, startDate: '2027-09-10', cardPayments: false });
    // No personal data on the public deposit page
    expect(JSON.stringify(page.body)).not.toContain(body.email);
    expect(JSON.stringify(page.body)).not.toContain('Juma');
  });

  it('shows visible placeholders for unset bank details, and real values when configured', async () => {
    const { api: req } = appWithMailbox();
    const { reference } = (await req().post('/api/bookings').send(validBooking())).body.data;
    const placeholder = await req().get(`/api/bookings/${reference}`);
    expect(placeholder.body.data.bankTransfer.configured).toBe(false);
    expect(placeholder.body.data.bankTransfer.details[0]).toEqual({ label: 'Account name', value: 'To be provided by Hakuna Matata Tanzania' });

    const { api: configured } = appWithMailbox({}, {
      BANK_ACCOUNT_NAME: 'Test Account', BANK_NAME: 'Test Bank', BANK_ACCOUNT_NUMBER: '000111', BANK_SWIFT: 'TESTTZTZ', BANK_BRANCH: 'Arusha',
    });
    const withBank = await configured().get(`/api/bookings/${reference}`);
    expect(withBank.body.data.bankTransfer.configured).toBe(true);
    expect(withBank.body.data.bankTransfer.details[2]).toEqual({ label: 'Account number', value: '000111' });
  });

  it.each([
    ['unknown tour', { tourSlug: 'no-such-tour' }],
    ['malformed tour slug', { tourSlug: 'Not A Slug' }],
    ['past date', { startDate: '2021-01-01' }],
    ['zero adults', { adults: 0 }],
    ['bad email', { email: 'x@' }],
  ])('invalid input (%s) -> 400 and nothing saved', async (_label, override) => {
    const { api: req, sent } = appWithMailbox();
    const body = { ...validBooking(), ...override };
    const res = await req().post('/api/bookings').send(body);
    expect(res.status).toBe(400);
    expect(sent).toHaveLength(0);
    expect(await prisma.booking.count({ where: { email: body.email } })).toBe(0);
  });

  it('honeypot: looks like success, saves nothing, and the returned reference does not exist', async () => {
    const { api: req, sent } = appWithMailbox();
    const body = { ...validBooking(), website: 'spam' };
    const res = await req().post('/api/bookings').send(body);
    expect(res.status).toBe(201);
    expect(await prisma.booking.count({ where: { email: body.email } })).toBe(0);
    expect(sent).toHaveLength(0);
    expect((await req().get(`/api/bookings/${res.body.data.reference}`)).status).toBe(404);
  });

  it('rate limit: returns 429 after the per-IP limit', async () => {
    const { api: req } = appWithMailbox({ formRateLimit: 1 });
    expect((await req().post('/api/bookings').send(validBooking())).status).toBe(201);
    expect((await req().post('/api/bookings').send(validBooking())).status).toBe(429);
  });

  it('GET validates the reference: 400 malformed, 404 unknown', async () => {
    expect((await api().get('/api/bookings/12345')).status).toBe(400);
    expect((await api().get('/api/bookings/HMT-AAAAAAAAAA')).status).toBe(404);
  });

  it('card checkout is disabled by default (404)', async () => {
    const { api: req } = appWithMailbox();
    const { reference } = (await req().post('/api/bookings').send(validBooking())).body.data;
    expect((await req().post(`/api/bookings/${reference}/checkout`)).status).toBe(404);
  });
});

describe('Stripe test provider', () => {
  const base = loadEnv();
  it('is disabled by default and refuses live keys', () => {
    expect(stripeTestProvider(base).enabled).toBe(false);
    expect(stripeTestProvider({ ...base, PAYMENTS_ENABLED: true, STRIPE_SECRET_KEY: 'sk_live_abc' }).enabled).toBe(false);
    expect(stripeTestProvider({ ...base, PAYMENTS_ENABLED: true, STRIPE_SECRET_KEY: 'sk_test_abc' }).enabled).toBe(true);
  });

  it('creates a test-mode checkout session for the deposit (mocked fetch)', async () => {
    let captured: { url: string; body: string } | undefined;
    const fakeFetch = (async (url: string, init: RequestInit) => {
      captured = { url, body: String(init.body) };
      return new Response(JSON.stringify({ url: 'https://checkout.stripe.test/s/1' }), { status: 200 });
    }) as unknown as typeof fetch;
    const provider = stripeTestProvider({ ...base, PAYMENTS_ENABLED: true, STRIPE_SECRET_KEY: 'sk_test_abc' }, fakeFetch);
    const method = await provider.depositMethod({ reference: 'HMT-ABCDEFGHJK', tourTitle: 'Trip', depositUsd: 2888, customerEmail: 'a@b.test', returnUrl: 'http://x/r' });
    expect(method).toEqual({ kind: 'redirect', url: 'https://checkout.stripe.test/s/1' });
    expect(captured?.url).toBe('https://api.stripe.com/v1/checkout/sessions');
    expect(new URLSearchParams(captured?.body).get('line_items[0][price_data][unit_amount]')).toBe('288800');
  });
});

describe('error hygiene', () => {
  it('malformed JSON -> 400 without stack trace', async () => {
    const res = await api().post('/api/enquiries/plan-safari').set('Content-Type', 'application/json').send('{"name": ');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Malformed JSON' });
    expect(res.text).not.toMatch(/at .*\.(ts|js):\d+/);
  });

  it('oversized body -> 413', async () => {
    const res = await api().post('/api/enquiries/plan-safari').send({ message: 'x'.repeat(30_000) });
    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: 'Request too large' });
  });
});
