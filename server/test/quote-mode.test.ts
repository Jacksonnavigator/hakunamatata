// Quote mode (SHOW_PRICES unset or false, the production default): no price, estimate, deposit or
// currency amount in any public API response or email. The other suites run with SHOW_PRICES=true.
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.ts';
import { env, appWithMailbox } from './helpers.ts';
import { stripPrices } from '../src/middleware/hidePrices.ts';

const prisma = new PrismaClient();
const quoteEnv = { ...env, SHOW_PRICES: false };
const app = createApp(quoteEnv, { mailer: { send: async () => {} }, formRateLimit: 1000 });
const get = (path: string) => request(app).get(path);
const uniqueEmail = (tag: string) => `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

/** Currency symbols, USD, dollar amounts and "from <amount>" prices. */
const MONEY = /[$€£]\s?\d|\bUSD\b|US\$|\bUS dollars?\b|\bfrom\s+\$?\d[\d,]*\b(?!\s*(?:m\b|km|days?|nights?|people|guests))/i;
const PRICE_FIELDS = /"(fromPriceUsd|priceConfirmed|pricePerPersonDayUsd|totalEstimateUsd|depositUsd|depositPercent|estimate|estimateLowUsd|estimateHighUsd|bankTransfer|cardPayments)"/;

function expectNoPrices(label: string, body: unknown) {
  const json = JSON.stringify(body);
  expect(json, `${label}: price field`).not.toMatch(PRICE_FIELDS);
  expect(json, `${label}: money text`).not.toMatch(MONEY);
}

/**
 * The client's own FAQ answer on currency says US dollars are widely accepted: travel advice, not a
 * price, and kept word for word. Only that one answer is left out of the scan; everything else is checked.
 */
const CURRENCY_QUESTION = 'What currency is used in Tanzania, and how much cash should I bring?';
function withoutCurrencyAdvice(body: unknown): unknown {
  const page = (body as { data?: { faqGroups?: { items: { question: string }[] }[] } }).data;
  if (!page?.faqGroups) return body;
  const faqGroups = page.faqGroups.map((g) => ({ ...g, items: g.items.filter((i) => i.question !== CURRENCY_QUESTION) }));
  return { ...(body as object), data: { ...page, faqGroups } };
}

describe('quote mode: public API responses', () => {
  const PUBLIC_PATHS = [
    '/api/site',
    '/api/tours',
    '/api/tours?featured=true',
    '/api/tours/serengeti-6-day-safari',
    '/api/parks',
    '/api/parks/serengeti',
    '/api/kilimanjaro/routes',
    '/api/kilimanjaro/routes/lemosho',
    '/api/testimonials',
    '/api/blog',
    '/api/search?q=safari',
    '/api/search?q=kilimanjaro',
    '/api/legal/terms',
    '/api/legal/cancellation-policy',
    '/api/pages/home',
    '/api/pages/safaris',
    '/api/pages/kilimanjaro',
    '/api/pages/plan-my-safari',
    '/api/pages/book',
    '/api/pages/why-us',
    '/api/pages/faq',
    '/api/pages/about',
    '/api/pages/northern-circuit',
    '/api/pages/southern-circuit',
    '/api/pages/our-guides',
    '/api/pages/our-safari-vehicles',
    '/api/pages/tailor-made',
    '/api/pages/our-story',
    '/api/pages/responsible-tourism',
    '/api/pages/camping-safaris',
    '/api/pages/cultural-experiences',
  ];

  it.each(PUBLIC_PATHS)('%s has no prices', async (path) => {
    const res = await get(path);
    expect(res.status, path).toBe(200);
    expectNoPrices(path, withoutCurrencyAdvice(res.body));
  });

  it('reports showPrices false and the confirmed trading name with registration placeholders', async () => {
    const res = await get('/api/site');
    expect(res.body.data.showPrices).toBe(false);
    expect(res.body.data.company).toMatchObject({ tradingName: 'HAKUNA MATATA TANZANIA' });
  });

  it('hides the rate guide (page and rates endpoint)', async () => {
    expect((await get('/api/pages/rate-guide')).status).toBe(404);
    expect((await get('/api/rates')).status).toBe(404);
  });

  it('ignores price filters instead of probing by price', async () => {
    const all = (await get('/api/tours')).body.meta.count;
    expect((await get('/api/tours?minPrice=999999')).body.meta.count).toBe(all);
    expect((await get('/api/tours?maxPrice=1')).body.meta.count).toBe(all);
  });

  it('does not filter the admin API', async () => {
    // Admin responses need a session; the filter must not touch them, so a 401 body is passed through as-is.
    const res = await get('/api/admin/tours');
    expect(res.status).toBe(401);
  });

  it('stripPrices removes price keys at any depth and leaves other values', () => {
    expect(stripPrices({ a: 1, fromPriceUsd: 2, tours: [{ title: 'x', depositUsd: 3 }], at: new Date(0) })).toEqual({
      a: 1,
      tours: [{ title: 'x' }],
      at: new Date(0),
    });
  });
});

describe('quote mode: booking becomes a quote request', () => {
  it('saves the request with no totals, sends both emails without money, and serves no payment details', async () => {
    const { api: post, sent } = appWithMailbox({}, { SHOW_PRICES: false });
    const email = uniqueEmail('quote');
    const res = await post()
      .post('/api/bookings')
      .send({ tourSlug: 'serengeti-6-day-safari', startDate: '2027-09-10', adults: 2, children: 1, name: 'Juma Guest', email, phone: '', country: 'Kenya', message: '', website: '' });
    expect(res.status).toBe(201);
    const { reference } = res.body.data;

    const saved = await prisma.booking.findUniqueOrThrow({ where: { reference } });
    expect(saved.totalEstimateUsd).toBeNull();
    expect(saved.depositUsd).toBeNull();

    expect(sent).toHaveLength(2);
    expect(sent.map((m) => m.subject)).toEqual([expect.stringMatching(/^New quote request HMT-/), expect.stringMatching(/^Your quote request HMT-/)]);
    for (const m of sent) {
      expect(m.text).not.toMatch(MONEY);
      expect(m.text).not.toMatch(/deposit|estimate/i);
      expect(m.html).not.toMatch(MONEY);
    }
    expect(sent[1]!.text).toMatch(/tailored quote/);

    const view = await post().get(`/api/bookings/${reference}`);
    expect(view.status).toBe(200);
    expect(view.body.data).toMatchObject({ reference, quoteRequest: true });
    expectNoPrices('booking view', view.body);

    expect((await post().post(`/api/bookings/${reference}/checkout`).send({})).status).toBe(404);
  });
});

describe('quote mode: Plan My Safari', () => {
  it('stores no estimate, returns none, and emails no estimate or budget amounts', async () => {
    const { api: post, sent } = appWithMailbox({}, { SHOW_PRICES: false });
    const email = uniqueEmail('plan-quote');
    const res = await post()
      .post('/api/enquiries/plan-safari')
      .send({
        arrivalDate: '2027-08-01',
        departureDate: '2027-08-06',
        adults: 2,
        children: 0,
        interests: ['SAFARI'],
        budget: '2000_4000',
        accommodation: 'MIDRANGE',
        name: 'Asha Traveller',
        email,
        phone: '',
        country: '',
        message: '',
        website: '',
      });
    expect(res.status).toBe(201);
    expectNoPrices('plan response', res.body);

    const saved = await prisma.enquiry.findFirstOrThrow({ where: { email } });
    expect(saved.estimateLowUsd).toBeNull();
    expect(saved.estimateHighUsd).toBeNull();
    expect(saved.budget).toBe('2000_4000');

    expect(sent).toHaveLength(2);
    for (const m of sent) {
      expect(m.text).not.toMatch(MONEY);
      expect(m.text).not.toMatch(/estimate/i);
      expect(m.text).toMatch(/Budget\W+Mid-range/);
    }
  });
});
