import { afterAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { api, appWithMailbox } from './helpers.ts';
import { searchTerms } from '../src/routes/search.ts';
import { whatsappDigits } from '../src/routes/site.ts';
import { parseRichText, readingMinutes } from '../src/shared/richText.ts';

const prisma = new PrismaClient();
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const uniqueEmail = (tag: string) => `${tag}-${uid()}@example.test`;
const created: string[] = [];

async function makePost(over: Partial<{ slug: string; title: string; category: string; body: string; published: boolean; publishedAt: Date }> = {}) {
  const slug = over.slug ?? `test-post-${uid()}`;
  created.push(slug);
  return prisma.blogPost.create({
    data: {
      slug,
      title: over.title ?? `Test post ${slug}`,
      excerpt: 'A short excerpt for testing.',
      body: over.body ?? 'First paragraph.\n\n## A heading\n\nSecond paragraph.',
      category: over.category ?? 'Test Category',
      coverImage: '/images/blog/stone-town-first-timers-guide.svg',
      author: 'Test',
      published: over.published ?? true,
      publishedAt: over.publishedAt ?? new Date('2026-01-01T00:00:00Z'),
      isPlaceholder: false,
    },
  });
}

afterAll(async () => {
  await prisma.blogPost.deleteMany({ where: { slug: { in: created } } });
  await prisma.$disconnect();
});

// ------------------------------------------------------------------ blog

describe('GET /api/blog', () => {
  it('lists only published posts, newest first, with reading time and categories', async () => {
    const hidden = await makePost({ published: false, title: 'Hidden draft post' });
    const future = await makePost({ publishedAt: new Date(Date.now() + 7 * 86_400_000), title: 'Scheduled future post' });
    const res = await api().get('/api/blog?page=1');
    expect(res.status).toBe(200);
    const slugs = res.body.data.map((p: { slug: string }) => p.slug);
    expect(slugs).not.toContain(hidden.slug);
    expect(slugs).not.toContain(future.slug);
    expect(res.body.data[0]).toHaveProperty('readingMinutes');
    expect(res.body.data[0]).not.toHaveProperty('body');
    expect(res.body.meta.categories.length).toBeGreaterThan(0);
  });

  it('filters by category and paginates (9 per page)', async () => {
    const category = `Paging ${uid()}`;
    for (let i = 0; i < 11; i++) await makePost({ category, publishedAt: new Date(Date.UTC(2025, 0, i + 1)) });
    const p1 = await api().get(`/api/blog?category=${encodeURIComponent(category)}`);
    expect(p1.body.meta).toMatchObject({ total: 11, page: 1, pageSize: 9, pages: 2, count: 9 });
    const p2 = await api().get(`/api/blog?category=${encodeURIComponent(category)}&page=2`);
    expect(p2.body.meta).toMatchObject({ page: 2, count: 2 });
    const overlap = p2.body.data.filter((p: { slug: string }) => p1.body.data.some((q: { slug: string }) => q.slug === p.slug));
    expect(overlap).toHaveLength(0);
  });

  it.each([['page=0'], ['page=abc'], ['page=1001'], [`category=${'x'.repeat(61)}`]])('invalid query %s -> 400', async (qs) => {
    expect((await api().get(`/api/blog?${qs}`)).status).toBe(400);
  });
});

describe('GET /api/blog/:slug', () => {
  it('returns a published post with reading time and related posts (same category first)', async () => {
    const category = `Related ${uid()}`;
    const a = await makePost({ category, body: Array.from({ length: 700 }, () => 'word').join(' ') });
    const b = await makePost({ category });
    const res = await api().get(`/api/blog/${a.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.readingMinutes).toBe(3); // 700 words / 220 wpm
    expect(res.body.data.related[0].slug).toBe(b.slug);
    expect(res.body.data.related.length).toBeLessThanOrEqual(3);
    expect(res.body.data.related.map((r: { slug: string }) => r.slug)).not.toContain(a.slug);
  });

  it('unpublished and future-dated posts return 404', async () => {
    const draft = await makePost({ published: false });
    const future = await makePost({ publishedAt: new Date(Date.now() + 86_400_000) });
    for (const p of [draft, future]) {
      const res = await api().get(`/api/blog/${p.slug}`);
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Post not found' });
    }
    expect((await api().get('/api/blog/no-such-post')).status).toBe(404);
    expect((await api().get('/api/blog/Bad_Slug')).status).toBe(400);
  });

  it('returns a body containing markup as plain JSON text (rendered inert by the client)', async () => {
    const body = 'Hello <script>alert(1)</script>\n\n<img src=x onerror="alert(2)">';
    const p = await makePost({ body });
    const res = await api().get(`/api/blog/${p.slug}`);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.data.body).toBe(body);
    // The structured parser yields text blocks only; there is no HTML block type.
    expect(parseRichText(body)).toEqual([
      { type: 'p', text: 'Hello <script>alert(1)</script>' },
      { type: 'p', text: '<img src=x onerror="alert(2)">' },
    ]);
  });
});

describe('structured text parser', () => {
  it('parses headings, lists and paragraphs, with unique anchor ids', () => {
    expect(parseRichText('Intro line one\nline two\n\n## Packing\n- Hat\n- Boots\nAfter list\n\n## Packing')).toEqual([
      { type: 'p', text: 'Intro line one line two' },
      { type: 'h2', text: 'Packing', id: 'packing' },
      { type: 'ul', items: ['Hat', 'Boots'] },
      { type: 'p', text: 'After list' },
      { type: 'h2', text: 'Packing', id: 'packing-2' },
    ]);
    expect(readingMinutes('short')).toBe(1);
  });
});

// ------------------------------------------------------------------ legal + site info

describe('GET /api/legal/:slug', () => {
  it('serves privacy, terms and cancellation policy from the database', async () => {
    for (const slug of ['privacy', 'terms', 'cancellation-policy']) {
      const res = await api().get(`/api/legal/${slug}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({ slug });
      expect(res.body.data.body.length).toBeGreaterThan(100);
    }
  });

  it('unknown or unpublished pages -> 404', async () => {
    expect((await api().get('/api/legal/cookies')).status).toBe(404);
    expect((await api().get('/api/legal/..%2f..%2fetc')).status).toBe(404);
    await prisma.page.update({ where: { slug: 'terms' }, data: { published: false } });
    try {
      expect((await api().get('/api/legal/terms')).status).toBe(404);
    } finally {
      await prisma.page.update({ where: { slug: 'terms' }, data: { published: true } });
    }
  });
});

describe('GET /api/site', () => {
  it('returns null for unset contact details so the client can show placeholders', async () => {
    const { api: get } = appWithMailbox({}, { CONTACT_EMAIL: undefined, CONTACT_PHONE: '', WHATSAPP_NUMBER: undefined, OFFICE_ARUSHA_ADDRESS: undefined });
    const res = await get().get('/api/site');
    expect(res.body.data).toMatchObject({ email: null, phone: null, whatsapp: null });
    expect(res.body.data.offices.map((o: { city: string }) => o.city)).toEqual(['Arusha', 'Dar es Salaam', 'Zanzibar']);
    expect(res.body.data.offices[0]).toMatchObject({ address: null, mapUrl: null });
  });

  it('uses env values; WhatsApp normalised to digits; map link is a plain URL', async () => {
    const { api: get } = appWithMailbox({}, { CONTACT_EMAIL: 'hello@example.test', WHATSAPP_NUMBER: '+255 700 123 456', OFFICE_ARUSHA_ADDRESS: '1 Example Road' });
    const res = await get().get('/api/site');
    expect(res.body.data).toMatchObject({ email: 'hello@example.test', whatsapp: '255700123456' });
    expect(res.body.data.offices[0].mapUrl).toBe('https://www.google.com/maps/search/?api=1&query=1%20Example%20Road%2C%20Arusha%2C%20Tanzania');
    expect(whatsappDigits('12')).toBeNull();
    expect(whatsappDigits('not a number')).toBeNull();
  });
});

// ------------------------------------------------------------------ contact form

const validContact = (email = uniqueEmail('contact')) => ({
  name: 'Neema Visitor',
  email,
  phone: '+255 700 000 000',
  subject: 'Question about Zanzibar',
  message: 'Hello, can we add three nights in Zanzibar after our safari?',
  website: '',
});

describe('POST /api/enquiries/contact', () => {
  it('valid: saves a CONTACT enquiry and sends owner + acknowledgement emails', async () => {
    const { api: post, sent } = appWithMailbox({}, { OWNER_EMAIL: 'owner@example.test' });
    const body = validContact();
    const res = await post().post('/api/enquiries/contact').send(body);
    expect(res.status).toBe(201);
    const row = await prisma.enquiry.findFirst({ where: { email: body.email } });
    expect(row).toMatchObject({ type: 'CONTACT', status: 'NEW', name: 'Neema Visitor' });
    expect(row?.message).toContain('Question about Zanzibar');
    expect(sent.map((m) => m.to)).toEqual(['owner@example.test', body.email]);
    expect(sent[0]?.replyTo).toBe(body.email);
  });

  it.each([
    ['missing name', { name: '' }],
    ['bad email', { email: 'not-an-email' }],
    ['short message', { message: 'Hi' }],
    ['long message', { message: 'x'.repeat(2001) }],
    ['long subject', { subject: 'x'.repeat(121) }],
    ['bad phone', { phone: 'call me maybe' }],
  ])('invalid (%s) -> 400 with field errors, nothing saved, no email', async (_l, override) => {
    const { api: post, sent } = appWithMailbox();
    const body = { ...validContact(), ...override };
    const res = await post().post('/api/enquiries/contact').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(Object.keys(res.body.issues.fieldErrors).length).toBeGreaterThan(0);
    expect(sent).toHaveLength(0);
    if (body.email.includes('@')) expect(await prisma.enquiry.count({ where: { email: body.email } })).toBe(0);
  });

  it('honeypot: looks like success, saves and sends nothing', async () => {
    const { api: post, sent } = appWithMailbox();
    const body = { ...validContact(), website: 'https://spam.example' };
    const res = await post().post('/api/enquiries/contact').send(body);
    expect(res.status).toBe(201);
    expect(await prisma.enquiry.count({ where: { email: body.email } })).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('escapes user input in email HTML', async () => {
    const { api: post, sent } = appWithMailbox({}, { OWNER_EMAIL: 'owner@example.test' });
    await post().post('/api/enquiries/contact').send({ ...validContact(), message: '<b>bold</b> <script>x</script> message' });
    expect(sent[0]?.html).toContain('&lt;script&gt;');
    expect(sent[0]?.html).not.toContain('<script>');
  });

  it('rate limits per IP (429)', async () => {
    const { api: post } = appWithMailbox({ formRateLimit: 2 });
    expect((await post().post('/api/enquiries/contact').send(validContact())).status).toBe(201);
    expect((await post().post('/api/enquiries/contact').send(validContact())).status).toBe(201);
    const res = await post().post('/api/enquiries/contact').send(validContact());
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/Too many submissions/);
  });
});

// ------------------------------------------------------------------ newsletter

const tokenFrom = (text: string) => /token=([A-Za-z0-9_-]{43})/.exec(text)?.[1];

describe('newsletter', () => {
  it('requires explicit consent', async () => {
    const { api: post, sent } = appWithMailbox();
    const email = uniqueEmail('news');
    for (const consent of [undefined, false, 'true', 1]) {
      const res = await post().post('/api/newsletter/subscribe').send({ email, consent });
      expect(res.status).toBe(400);
      expect(res.body.issues.fieldErrors.consent).toBeDefined();
    }
    expect(await prisma.subscriber.count({ where: { email } })).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('subscribes once, sends a confirmation with an unsubscribe link; duplicates do not error or add rows', async () => {
    const { api: post, sent } = appWithMailbox();
    const email = uniqueEmail('news');
    const first = await post().post('/api/newsletter/subscribe').send({ email, consent: true, website: '' });
    expect(first.status).toBe(201);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe(email);
    expect(sent[0]?.headers?.['List-Unsubscribe']).toMatch(/\/newsletter\/unsubscribe\?token=/);
    const token = tokenFrom(sent[0]!.text);
    expect(token).toBeDefined();

    const again = await post().post('/api/newsletter/subscribe').send({ email: email.toUpperCase(), consent: true });
    expect(again.status).toBe(201);
    expect(again.body).toEqual(first.body); // identical response: no signal about existing subscribers
    expect(await prisma.subscriber.count({ where: { email } })).toBe(1);
    expect(sent).toHaveLength(1); // no repeat email

    const row = await prisma.subscriber.findUniqueOrThrow({ where: { email } });
    expect(row.unsubscribeToken).toBe(token);
    expect(row.consentAt).toBeInstanceOf(Date);
  });

  it('honeypot: success response, no row, no email', async () => {
    const { api: post, sent } = appWithMailbox();
    const email = uniqueEmail('news-bot');
    const res = await post().post('/api/newsletter/subscribe').send({ email, consent: true, website: 'x' });
    expect(res.status).toBe(201);
    expect(await prisma.subscriber.count({ where: { email } })).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('unsubscribe: wrong token fails, right token works, and re-subscribing issues a new token', async () => {
    const { api: post, sent } = appWithMailbox();
    const email = uniqueEmail('news');
    await post().post('/api/newsletter/subscribe').send({ email, consent: true });
    const token = tokenFrom(sent[0]!.text)!;

    const wrong = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
    expect((await post().post('/api/newsletter/unsubscribe').send({ token: wrong })).status).toBe(404);
    expect((await post().post('/api/newsletter/unsubscribe').send({ token: 'short' })).status).toBe(400);
    expect((await post().post('/api/newsletter/unsubscribe').send({})).status).toBe(400);
    expect((await prisma.subscriber.findUniqueOrThrow({ where: { email } })).unsubscribedAt).toBeNull();

    const ok = await post().post('/api/newsletter/unsubscribe').send({ token });
    expect(ok.status).toBe(200);
    expect((await prisma.subscriber.findUniqueOrThrow({ where: { email } })).unsubscribedAt).toBeInstanceOf(Date);
    expect((await post().post('/api/newsletter/unsubscribe').send({ token })).status).toBe(200); // idempotent

    await post().post('/api/newsletter/subscribe').send({ email, consent: true });
    const row = await prisma.subscriber.findUniqueOrThrow({ where: { email } });
    expect(row.unsubscribedAt).toBeNull();
    expect(row.unsubscribeToken).not.toBe(token);
    expect(sent).toHaveLength(2);
    expect((await post().post('/api/newsletter/unsubscribe').send({ token })).status).toBe(404); // old link is dead
  });

  it('rate limits subscribe per IP (429)', async () => {
    const { api: post } = appWithMailbox({ formRateLimit: 1 });
    expect((await post().post('/api/newsletter/subscribe').send({ email: uniqueEmail('n'), consent: true })).status).toBe(201);
    expect((await post().post('/api/newsletter/subscribe').send({ email: uniqueEmail('n'), consent: true })).status).toBe(429);
  });
});

// ------------------------------------------------------------------ search

describe('GET /api/search', () => {
  const search = async (q: string) => api().get('/api/search').query({ q });
  const urls = (body: { data: { url: string }[] }) => body.data.map((r) => r.url);

  it('"serengeti" finds Serengeti tours and the park, case-insensitively', async () => {
    const res = await search('SeReNgEtI');
    expect(res.status).toBe(200);
    expect(urls(res.body)).toContain('/safaris/serengeti-6-day-safari');
    expect(urls(res.body)).toContain('/parks/serengeti');
    expect(res.body.data[0].kind).toBe('tour');
  });

  it('"machame" finds the Kilimanjaro route', async () => {
    const res = await search('machame');
    expect(urls(res.body)).toContain('/kilimanjaro/routes/machame');
  });

  it('"great migration" finds the blog post (all terms must match)', async () => {
    const res = await search('great migration');
    expect(urls(res.body)).toContain('/blog/best-time-to-see-the-great-migration');
    expect((await search('migration zzzqqq')).body.data).toHaveLength(0);
  });

  it('excludes unpublished tours and unpublished posts', async () => {
    const draft = await makePost({ published: false, title: 'Xylophone draft article' });
    expect(urls((await search('xylophone')).body)).not.toContain(`/blog/${draft.slug}`);
    await prisma.tour.update({ where: { slug: 'serengeti-6-day-safari' }, data: { published: false } });
    try {
      expect(urls((await search('serengeti')).body)).not.toContain('/safaris/serengeti-6-day-safari');
    } finally {
      await prisma.tour.update({ where: { slug: 'serengeti-6-day-safari' }, data: { published: true } });
    }
  });

  it('empty and 1-character queries return no results, without error', async () => {
    for (const q of ['', ' ', 'a']) {
      const res = await search(q);
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.meta).toMatchObject({ tooShort: true, minLength: 2 });
    }
    expect((await api().get('/api/search')).status).toBe(200);
  });

  it('very long input is rejected with 400; non-string input too', async () => {
    expect((await search('x'.repeat(101))).status).toBe(400);
    expect((await search('serengeti '.repeat(1000))).status).toBe(400);
    expect((await api().get('/api/search?q=a&q=b')).status).toBe(400);
    expect((await api().get('/api/search?q[x]=1')).status).toBe(400);
  });

  it('limits results per type, treats LIKE wildcards literally, and never caches', async () => {
    const res = await search('safari');
    const perKind = res.body.data.reduce((m: Record<string, number>, r: { kind: string }) => ({ ...m, [r.kind]: (m[r.kind] ?? 0) + 1 }), {});
    for (const n of Object.values(perKind)) expect(n).toBeLessThanOrEqual(8);
    expect(res.headers['cache-control']).toBe('no-store');
    expect((await search('%%')).body.data).toEqual([]);
    expect((await search('__')).body.data).toEqual([]);
  });

  it('splits terms, drops 1-character words and caps at 5 terms', () => {
    expect(searchTerms('A Serengeti  serengeti safari')).toEqual(['serengeti', 'safari']);
    expect(searchTerms('aa bb cc dd ee ff gg')).toHaveLength(5);
    expect(searchTerms('100% sere_ngeti')).toEqual(['100', 'sere', 'ngeti']);
  });
});

// ------------------------------------------------------------------ reviews

describe('GET /api/testimonials (reviews)', () => {
  it('returns verified and isPlaceholder flags; samples shown when SHOW_SAMPLE_REVIEWS is on', async () => {
    const { api: get } = appWithMailbox({}, { SHOW_SAMPLE_REVIEWS: true });
    const res = await get().get('/api/testimonials');
    expect(res.body.meta.showingSamples).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    for (const t of res.body.data) expect(t).toHaveProperty('verified');
    expect(res.body.data.some((t: { isPlaceholder: boolean }) => t.isPlaceholder)).toBe(true);
  });

  it('hides sample reviews when the flag is off (production default)', async () => {
    const { api: get } = appWithMailbox({}, { SHOW_SAMPLE_REVIEWS: false });
    const res = await get().get('/api/testimonials');
    expect(res.body.meta.showingSamples).toBe(false);
    expect(res.body.data.every((t: { isPlaceholder: boolean }) => !t.isPlaceholder)).toBe(true);
  });
});

// ------------------------------------------------------------------ unconfirmed figures (redesign)

describe('Kilimanjaro success rates behind the sample-content flag', () => {
  it('sends unconfirmed rates when the flag is on', async () => {
    const { api: get } = appWithMailbox({}, { SHOW_SAMPLE_REVIEWS: true });
    const res = await get().get('/api/kilimanjaro/routes');
    expect(res.body.meta.showingSamples).toBe(true);
    for (const r of res.body.data) expect(typeof r.successRate).toBe('number');
  });

  it('returns null for unconfirmed rates when the flag is off (production default)', async () => {
    const { api: get } = appWithMailbox({}, { SHOW_SAMPLE_REVIEWS: false });
    const list = await get().get('/api/kilimanjaro/routes');
    for (const r of list.body.data) expect(r).toMatchObject({ successRateConfirmed: false, successRate: null });
    const one = await get().get('/api/kilimanjaro/routes/lemosho');
    expect(one.body.data.successRate).toBeNull();
  });
});

describe('Park UNESCO flag', () => {
  it('is true only for the seeded sites', async () => {
    const res = await api().get('/api/parks');
    const unesco = res.body.data.filter((p: { unescoSite: boolean }) => p.unescoSite).map((p: { slug: string }) => p.slug);
    expect(unesco.sort()).toEqual(['kilimanjaro', 'ngorongoro', 'nyerere', 'serengeti']);
  });
});
