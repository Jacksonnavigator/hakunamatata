import { mkdtempSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, beforeAll, vi } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.ts';
import { env } from './helpers.ts';
import { localDiskStorage } from '../src/storage/storage.ts';
import { csvCell, neutralizeCell } from '../src/admin/csv.ts';

// Admin tests do many bcrypt hashes and full HTTP round trips; allow more time in this file only.
vi.setConfig({ testTimeout: 20_000 });

const prisma = new PrismaClient();
const ORIGIN = env.CLIENT_ORIGIN;
const ADMIN = { email: 'admin@example.test', password: 'test-admin-password-123' };
const noMail = { send: async () => {} };

function makeApp(opts: { loginLimits?: { perIp: number; perEmail: number }; uploadDir?: string } = {}) {
  const uploadDir = opts.uploadDir ?? mkdtempSync(join(tmpdir(), 'hmt-uploads-'));
  const app = createApp({ ...env, UPLOAD_DIR: uploadDir }, {
    mailer: noMail,
    storage: localDiskStorage(uploadDir),
    loginLimits: opts.loginLimits ?? { perIp: 1000, perEmail: 1000 },
  });
  return { app, uploadDir };
}

/** Logged-in agent; state-changing calls must send the Origin header (CSRF check). */
async function signedIn(app: Express) {
  const agent = request.agent(app);
  const res = await agent.post('/api/admin/auth/login').set('Origin', ORIGIN).send(ADMIN);
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  return agent;
}

// ---------- route enumeration ----------
interface Layer {
  route?: { path: string; methods: Record<string, boolean> };
  handle: { stack?: Layer[] };
  regexp: RegExp & { fast_slash?: boolean };
  name: string;
}

/** Recovers a mount path from an Express 4 layer regexp, e.g. ^\/api\/admin\/?(?=\/|$) -> /api/admin */
const mountPath = (layer: Layer) =>
  layer.regexp.fast_slash ? '' : layer.regexp.source.replace('^', '').replace('\\/?(?=\\/|$)', '').replace(/\\\//g, '/');

function listRoutes(stack: Layer[], prefix = ''): { method: string; path: string }[] {
  const out: { method: string; path: string }[] = [];
  for (const layer of stack) {
    if (layer.route) {
      for (const m of Object.keys(layer.route.methods)) out.push({ method: m.toUpperCase(), path: prefix + (layer.route.path === '/' ? '' : layer.route.path) });
    } else if (layer.name === 'router' && layer.handle.stack) {
      out.push(...listRoutes(layer.handle.stack, prefix + mountPath(layer)));
    }
  }
  return out;
}

describe('admin route protection', () => {
  const { app } = makeApp();
  const all = listRoutes((app as unknown as { _router: { stack: Layer[] } })._router.stack).filter((r) => r.path.startsWith('/api/admin'));
  const protectedRoutes = all.filter((r) => !(r.method === 'POST' && r.path === '/api/admin/auth/login'));
  const fakeId = 'cm0000000000000000000000a';

  it('finds every admin route', () => {
    // Sanity check that enumeration works: these must all be present.
    const keys = all.map((r) => `${r.method} ${r.path}`);
    for (const expected of [
      'POST /api/admin/auth/login', 'POST /api/admin/auth/logout', 'GET /api/admin/auth/me', 'POST /api/admin/auth/password',
      'GET /api/admin/dashboard', 'GET /api/admin/enquiries', 'GET /api/admin/enquiries/export.csv', 'PATCH /api/admin/enquiries/:id',
      'GET /api/admin/bookings', 'PATCH /api/admin/bookings/:id', 'POST /api/admin/tours', 'DELETE /api/admin/tours/:id',
      'PATCH /api/admin/tours/:id/published', 'PUT /api/admin/parks/:id', 'POST /api/admin/routes', 'PUT /api/admin/rates/:id',
      'DELETE /api/admin/posts/:id', 'POST /api/admin/testimonials', 'POST /api/admin/uploads',
    ]) expect(keys).toContain(expected);
    // 3 auth (me, logout, password) + 8 inbox/dashboard/export + 35 CRUD (7 resources x 5, incl. pages) + 1 publish toggle + 1 upload.
    // Update this number deliberately when adding an admin route; the 401 test below covers it automatically.
    expect(protectedRoutes).toHaveLength(48);
  });

  it('every admin route except login returns 401 without a session (with and without a same-origin header)', async () => {
    const results: string[] = [];
    for (const r of protectedRoutes) {
      const path = r.path.replace(':id', fakeId);
      for (const origin of [undefined, ORIGIN]) {
        let req = request(app)[r.method.toLowerCase() as 'get'](path);
        if (origin) req = req.set('Origin', origin);
        const res = await req.send(r.method === 'GET' ? undefined : {});
        if (res.status !== 401) results.push(`${r.method} ${path} -> ${res.status}`);
      }
    }
    expect(results).toEqual([]);
    console.log(`[admin] verified 401 on ${protectedRoutes.length} protected admin routes`);
  });

  it('rejects a forged or tampered session cookie', async () => {
    const forged = 'hmt_admin=eyJhbGciOiJub25lIn0.eyJzdWIiOiJ4In0.';
    expect((await request(app).get('/api/admin/dashboard').set('Cookie', forged)).status).toBe(401);
  });

  it('unknown admin paths also require a session', async () => {
    expect((await request(app).get('/api/admin/does-not-exist')).status).toBe(401);
  });

  it('sets noindex on admin responses', async () => {
    expect((await request(app).get('/api/admin/dashboard')).headers['x-robots-tag']).toBe('noindex, nofollow');
  });
});

describe('admin login', () => {
  it('logs in, sets an httpOnly SameSite=Strict cookie, and logout clears it', async () => {
    const { app } = makeApp();
    const agent = request.agent(app);
    const res = await agent.post('/api/admin/auth/login').set('Origin', ORIGIN).send(ADMIN);
    expect(res.status).toBe(200);
    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toMatch(/hmt_admin=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/admin/);
    expect(cookie).toMatch(/Max-Age=7200/);
    expect((await agent.get('/api/admin/auth/me')).body.data.email).toBe(ADMIN.email);

    const out = await agent.post('/api/admin/auth/logout').set('Origin', ORIGIN);
    expect(out.status).toBe(204);
    expect(String(out.headers['set-cookie'])).toMatch(/hmt_admin=;/);
    expect((await agent.get('/api/admin/auth/me')).status).toBe(401);
  });

  it('wrong password and unknown email return an identical response', async () => {
    const { app } = makeApp();
    const wrong = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: ADMIN.email, password: 'wrong-password-123' });
    const unknown = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'nobody@example.test', password: 'wrong-password-123' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body).toEqual({ error: 'Incorrect email or password' });
    expect(wrong.headers['set-cookie']).toBeUndefined();
    expect(unknown.headers['set-cookie']).toBeUndefined();
  });

  it('rate limits failed logins per email (429)', async () => {
    const { app } = makeApp({ loginLimits: { perIp: 100, perEmail: 3 } });
    const attempt = () => request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'target@example.test', password: 'guess-guess-123' });
    for (let i = 0; i < 3; i++) expect((await attempt()).status).toBe(401);
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toMatch(/Too many sign-in attempts/);
    // A different email from the same IP is not blocked by the per-email limit
    const other = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'other@example.test', password: 'guess-guess-123' });
    expect(other.status).toBe(401);
  });

  it('rate limits failed logins per IP (429), even across different emails', async () => {
    const { app } = makeApp({ loginLimits: { perIp: 3, perEmail: 100 } });
    for (let i = 0; i < 3; i++) {
      expect((await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: `x${i}@example.test`, password: 'guess-guess-123' })).status).toBe(401);
    }
    expect((await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'y@example.test', password: 'guess-guess-123' })).status).toBe(429);
  });
});

describe('CSRF (Origin check on state-changing requests)', () => {
  it('rejects a state-changing request with a wrong Origin, missing Origin/Referer, or wrong Referer', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const enquiry = await prisma.enquiry.create({ data: { type: 'CONTACT', name: 'CSRF Test', email: 'csrf@example.test' } });
    const wrong = await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Origin', 'https://evil.example').send({ internalNotes: 'x' });
    expect(wrong.status).toBe(403);
    expect(wrong.body).toEqual({ error: 'Request origin not allowed' });
    expect((await agent.patch(`/api/admin/enquiries/${enquiry.id}`).send({ internalNotes: 'x' })).status).toBe(403);
    expect((await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Referer', 'https://evil.example/page').send({ internalNotes: 'x' })).status).toBe(403);
    // Same origin via Referer only is accepted
    expect((await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Referer', `${ORIGIN}/admin/inbox`).send({ internalNotes: 'ok' })).status).toBe(200);
  });

  it('login itself requires a same-origin request (login CSRF)', async () => {
    const { app } = makeApp();
    expect((await request(app).post('/api/admin/auth/login').set('Origin', 'https://evil.example').send(ADMIN)).status).toBe(403);
  });

  it('GET requests do not need an Origin', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    expect((await agent.get('/api/admin/dashboard')).status).toBe(200);
  });
});

describe('change password', () => {
  it('requires the current password, enforces 12+ chars, and invalidates other sessions', async () => {
    const { app } = makeApp();
    const a = await signedIn(app);
    const b = await signedIn(app);
    const tooShort = await a.post('/api/admin/auth/password').set('Origin', ORIGIN).send({ currentPassword: ADMIN.password, newPassword: 'short', confirmPassword: 'short' });
    expect(tooShort.status).toBe(400);
    expect(tooShort.body.issues.fieldErrors.newPassword[0]).toMatch(/12/);
    const badCurrent = await a.post('/api/admin/auth/password').set('Origin', ORIGIN).send({ currentPassword: 'nope-nope-nope', newPassword: 'a-brand-new-password', confirmPassword: 'a-brand-new-password' });
    expect(badCurrent.status).toBe(400);
    expect(badCurrent.body.issues.fieldErrors.currentPassword).toEqual(['Current password is incorrect']);

    const ok = await a.post('/api/admin/auth/password').set('Origin', ORIGIN).send({ currentPassword: ADMIN.password, newPassword: 'a-brand-new-password', confirmPassword: 'a-brand-new-password' });
    expect(ok.status).toBe(200);
    expect((await a.get('/api/admin/auth/me')).status).toBe(200); // re-issued session
    expect((await b.get('/api/admin/auth/me')).status).toBe(401); // old session invalidated
    expect((await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send(ADMIN)).status).toBe(401); // old password rejected

    // Restore the seed password for other tests
    const back = await a.post('/api/admin/auth/password').set('Origin', ORIGIN).send({ currentPassword: 'a-brand-new-password', newPassword: ADMIN.password, confirmPassword: ADMIN.password });
    expect(back.status).toBe(200);
  });
});

describe('tours CRUD and public visibility', () => {
  let app: Express;
  let agent: Awaited<ReturnType<typeof signedIn>>;
  beforeAll(async () => {
    app = makeApp().app;
    agent = await signedIn(app);
  });

  const newTour = (slug: string) => ({
    slug,
    title: 'Test Tour From Admin',
    category: 'SAFARI',
    style: 'LUXURY',
    durationDays: 4,
    summary: 'A short test tour created from the admin API.',
    description: 'Long description of the test tour.',
    fromPriceUsd: 4100,
    priceConfirmed: false,
    highlights: 'Lions\nElephants\n\n',
    itinerary: [{ day: 1, title: 'Arrive', description: 'Arrive in Arusha.' }],
    inclusions: ['Park fees'],
    exclusions: '',
    faqs: [],
    gallery: [],
    heroImage: '/images/tours/serengeti-6-day-safari.svg',
    featured: false,
    published: true,
    sortOrder: 99,
    parkSlugs: ['serengeti', 'tarangire'],
    routeSlug: '',
  });

  it('create -> public, edit price -> public, unpublish -> hidden, delete -> gone', async () => {
    const slug = `admin-test-${Date.now()}`;
    const created = await agent.post('/api/admin/tours').set('Origin', ORIGIN).send(newTour(slug));
    expect(created.status, JSON.stringify(created.body)).toBe(201);
    const id = created.body.data.id;

    const pub = await request(app).get(`/api/tours/${slug}`);
    expect(pub.status).toBe(200);
    expect(pub.body.data).toMatchObject({ fromPriceUsd: 4100, highlights: ['Lions', 'Elephants'], isPlaceholder: false });
    expect((await request(app).get('/api/tours?park=tarangire')).body.data.map((t: { slug: string }) => t.slug)).toContain(slug);

    const detail = (await agent.get(`/api/admin/tours/${id}`)).body.data;
    expect(detail).toMatchObject({ parkSlugs: ['serengeti', 'tarangire'], routeSlug: '', bookingCount: 0 });

    expect((await agent.put(`/api/admin/tours/${id}`).set('Origin', ORIGIN).send({ ...newTour(slug), fromPriceUsd: 4450 })).status).toBe(200);
    expect((await request(app).get(`/api/tours/${slug}`)).body.data.fromPriceUsd).toBe(4450);

    expect((await agent.patch(`/api/admin/tours/${id}/published`).set('Origin', ORIGIN).send({ published: false })).status).toBe(200);
    expect((await request(app).get(`/api/tours/${slug}`)).status).toBe(404);
    expect((await request(app).get('/api/tours')).body.data.map((t: { slug: string }) => t.slug)).not.toContain(slug);

    expect((await agent.delete(`/api/admin/tours/${id}`).set('Origin', ORIGIN)).status).toBe(204);
    expect((await agent.get(`/api/admin/tours/${id}`)).status).toBe(404);
  });

  it('blocks deleting a tour that has bookings (409) and keeps it', async () => {
    const tour = await prisma.tour.findUniqueOrThrow({ where: { slug: 'serengeti-6-day-safari' } });
    await prisma.booking.create({
      data: { reference: `HMT-T${Date.now().toString(36).toUpperCase().slice(-9)}`, tourId: tour.id, tourTitle: tour.title, startDate: new Date('2027-09-10'), adults: 2, name: 'Test', email: 'b@example.test', totalEstimateUsd: 1, depositUsd: 1 },
    });
    const res = await agent.delete(`/api/admin/tours/${tour.id}`).set('Origin', ORIGIN);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/cannot be deleted\. Unpublish it instead/);
    expect(await prisma.tour.count({ where: { id: tour.id } })).toBe(1);
  });

  it('validates input: 400 with field errors, unknown park, duplicate slug 409', async () => {
    const bad = await agent.post('/api/admin/tours').set('Origin', ORIGIN).send({ ...newTour('x'), title: '', fromPriceUsd: -1, heroImage: 'https://evil.example/x.png' });
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body.issues.fieldErrors)).toEqual(expect.arrayContaining(['slug', 'title', 'fromPriceUsd', 'heroImage']));

    const unknownPark = await agent.post('/api/admin/tours').set('Origin', ORIGIN).send({ ...newTour(`t-${Date.now()}`), parkSlugs: ['atlantis'] });
    expect(unknownPark.status).toBe(400);
    expect(unknownPark.body.issues.fieldErrors.parkSlugs).toEqual(['Unknown park: atlantis']);

    const dup = await agent.post('/api/admin/tours').set('Origin', ORIGIN).send(newTour('serengeti-6-day-safari'));
    expect(dup.status).toBe(409);
    expect(dup.body.error).toBe('This slug is already used');

    const traversal = await agent.post('/api/admin/tours').set('Origin', ORIGIN).send({ ...newTour(`t2-${Date.now()}`), heroImage: '/uploads/../../.env.png' });
    expect(traversal.status).toBe(400);
  });
});

describe('other content resources', () => {
  it('parks, routes, rates, posts and testimonials: list, update and validate', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);

    const parks = (await agent.get('/api/admin/parks')).body.data;
    expect(parks).toHaveLength(23);
    const serengeti = parks.find((p: { slug: string }) => p.slug === 'serengeti');
    const parkBody = { ...serengeti, wildlife: 'Lion\nLeopard', bestMonths: '6, 7, 8', activities: ['Game drives'], summary: 'Updated summary for the Serengeti National Park.' };
    for (const k of ['id', 'createdAt', 'updatedAt', '_count']) delete parkBody[k];
    expect((await agent.put(`/api/admin/parks/${serengeti.id}`).set('Origin', ORIGIN).send(parkBody)).status).toBe(200);
    const pubPark = (await request(app).get('/api/parks/serengeti')).body.data;
    expect(pubPark).toMatchObject({ wildlife: ['Lion', 'Leopard'], bestMonths: [6, 7, 8], summary: 'Updated summary for the Serengeti National Park.' });
    expect((await agent.put(`/api/admin/parks/${serengeti.id}`).set('Origin', ORIGIN).send({ ...parkBody, bestMonths: '13' })).status).toBe(400);

    const routes = (await agent.get('/api/admin/routes')).body.data;
    expect(routes).toHaveLength(5);
    const r = routes[0];
    const routeBody = { slug: r.slug, name: r.name, minDays: 8, maxDays: 6, successRate: r.successRate, difficulty: r.difficulty, summary: r.summary, description: r.description, itinerary: [], packingList: [{ category: 'Gear', items: 'Poles\nHeadlamp' }], heroImage: r.heroImage, sortOrder: r.sortOrder, isPlaceholder: true };
    const badRoute = await agent.put(`/api/admin/routes/${r.id}`).set('Origin', ORIGIN).send(routeBody);
    expect(badRoute.status).toBe(400);
    expect(badRoute.body.issues.fieldErrors.maxDays).toBeDefined();

    const rates = (await agent.get('/api/admin/rates')).body.data;
    expect(rates).toHaveLength(36);
    const rate = rates[35]; // COMBO / LUXURY / PEAK: not asserted on by other test files
    const rateBody = { category: rate.category, style: rate.style, level: rate.level, label: rate.label, months: rate.months, pricePerPersonDayUsd: 255, notes: '', confirmed: true };
    expect((await agent.put(`/api/admin/rates/${rate.id}`).set('Origin', ORIGIN).send(rateBody)).status).toBe(200);
    const pubRate = (await request(app).get('/api/rates?category=COMBO')).body.data.find((x: { style: string; level: string }) => x.style === rate.style && x.level === rate.level);
    expect(pubRate).toMatchObject({ pricePerPersonDayUsd: 255, confirmed: true });
    const dupRate = await agent.post('/api/admin/rates').set('Origin', ORIGIN).send(rateBody);
    expect(dupRate.status).toBe(409);

    const post = await agent.post('/api/admin/posts').set('Origin', ORIGIN).send({ slug: `post-${Date.now()}`, title: 'A test post', excerpt: 'A short excerpt here.', body: 'Body text of the post.', category: 'Safari Tips', coverImage: '/images/blog/stone-town-first-timers-guide.svg', author: 'Team', published: false, publishedAt: '2026-12-01' });
    expect(post.status).toBe(201);
    expect((await agent.delete(`/api/admin/posts/${post.body.data.id}`).set('Origin', ORIGIN)).status).toBe(204);

    const t = await agent.post('/api/admin/testimonials').set('Origin', ORIGIN).send({ name: 'Real Guest', country: 'Canada', rating: 5, quote: 'A wonderful trip with great guides.', tripName: '', travelDate: '2026-10-01', published: true, isPlaceholder: false });
    expect(t.status).toBe(201);
    const pubT = (await request(app).get('/api/testimonials')).body.data;
    expect(pubT.some((x: { name: string; isPlaceholder: boolean }) => x.name === 'Real Guest' && !x.isPlaceholder)).toBe(true);
    expect((await agent.put(`/api/admin/testimonials/${t.body.data.id}`).set('Origin', ORIGIN).send({ name: 'Real Guest', country: '', rating: 9, quote: 'A wonderful trip with great guides.', tripName: '', travelDate: '', published: false, isPlaceholder: false })).status).toBe(400);
    expect((await agent.delete(`/api/admin/testimonials/${t.body.data.id}`).set('Origin', ORIGIN)).status).toBe(204);
  });
});

describe('inbox, status workflow and dashboard', () => {
  it('status change persists and shows in dashboard counts', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const enquiry = await prisma.enquiry.create({ data: { type: 'CONTACT', name: 'Status Test', email: `status-${Date.now()}@example.test` } });

    const before = (await agent.get('/api/admin/dashboard')).body.data.counts;
    const res = await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Origin', ORIGIN).send({ status: 'QUOTED', internalNotes: 'Sent quote by email.' });
    expect(res.status).toBe(200);
    const after = (await agent.get('/api/admin/dashboard')).body.data.counts;
    expect(after.enquiries.QUOTED).toBe(before.enquiries.QUOTED + 1);
    expect(after.enquiries.NEW).toBe(before.enquiries.NEW - 1);
    expect(after.total.QUOTED).toBe(before.total.QUOTED + 1);
    expect(await prisma.enquiry.findUnique({ where: { id: enquiry.id } })).toMatchObject({ status: 'QUOTED', internalNotes: 'Sent quote by email.' });

    expect((await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Origin', ORIGIN).send({ status: 'ARCHIVED' })).status).toBe(400);
    expect((await agent.patch(`/api/admin/enquiries/${enquiry.id}`).set('Origin', ORIGIN).send({})).status).toBe(400);
  });

  it('lists with search, status filter and pagination; bookings show reference and deposit', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const tag = `searchme${Date.now()}`;
    for (let i = 0; i < 3; i++) await prisma.enquiry.create({ data: { type: 'CONTACT', name: `Pager ${i}`, email: `${tag}-${i}@example.test` } });
    const page1 = await agent.get(`/api/admin/enquiries?q=${tag}&pageSize=5&page=1`);
    expect(page1.body.meta).toMatchObject({ total: 3, pages: 1 });
    const small = await agent.get(`/api/admin/enquiries?q=${tag}&pageSize=5&status=QUOTED`);
    expect(small.body.meta.total).toBe(0);
    expect((await agent.get('/api/admin/enquiries?status=BOGUS')).status).toBe(400);
    expect((await agent.get('/api/admin/enquiries?pageSize=1000')).status).toBe(400);

    const bookings = (await agent.get('/api/admin/bookings?pageSize=5')).body;
    expect(bookings.data[0]).toHaveProperty('reference');
    expect(bookings.data[0]).toHaveProperty('depositUsd');
    const one = (await agent.get(`/api/admin/bookings/${bookings.data[0].id}`)).body.data;
    expect(one.reference).toMatch(/^HMT-/);
  });
});

describe('CSV export', () => {
  it('neutralises formula injection in exported cells', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const tag = `csv${Date.now()}@example.test`;
    await prisma.enquiry.create({
      data: { type: 'CONTACT', status: 'LOST', name: '=HYPERLINK("http://evil.example","Click")', email: tag, message: '+SUM(A1:A9)', phone: '-1+2', country: '@cmd' },
    });
    const res = await agent.get('/api/admin/enquiries/export.csv?status=LOST');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="enquiries-\d{4}-\d{2}-\d{2}\.csv"/);
    const line = res.text.split('\r\n').find((l) => l.includes(tag))!;
    expect(line).toContain(`"'=HYPERLINK(""http://evil.example"",""Click"")"`);
    expect(line).toContain(`"'+SUM(A1:A9)"`);
    expect(line).toContain(`"'-1+2"`);
    expect(line).toContain(`"'@cmd"`);
    // No cell in the export begins with a formula character
    for (const l of res.text.split('\r\n').slice(1)) for (const cell of l.split(',')) expect(cell).not.toMatch(/^[=+\-@]/);
    // Status filter applied
    expect(res.text.split('\r\n').slice(1).filter(Boolean).every((l) => l.includes(',LOST,'))).toBe(true);
  });

  it('filters by date range and validates it', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const none = await agent.get('/api/admin/enquiries/export.csv?from=2001-01-01&to=2001-01-31');
    expect(none.text.split('\r\n').filter(Boolean)).toHaveLength(1); // header only
    expect((await agent.get('/api/admin/enquiries/export.csv?from=2027-01-02&to=2027-01-01')).status).toBe(400);
  });

  it('neutralizeCell / csvCell units', () => {
    expect(neutralizeCell('=1+1')).toBe("'=1+1");
    expect(neutralizeCell('\t=1')).toBe("'\t=1");
    expect(neutralizeCell('Normal text')).toBe('Normal text');
    expect(csvCell('a "quoted", value')).toBe('"a ""quoted"", value"');
    expect(csvCell(-5)).toBe('-5');
  });
});

describe('image uploads', () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0x24, 0, 0, 0]), Buffer.from('WEBPVP8 '), Buffer.alloc(32, 3)]);
  const exe = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(128, 0)]);
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>');

  it('accepts JPEG, PNG and WebP by signature with random server-side names, and serves them safely', async () => {
    const { app, uploadDir } = makeApp();
    const agent = await signedIn(app);
    for (const [buf, ext] of [[png, 'png'], [jpg, 'jpg'], [webp, 'webp']] as const) {
      const res = await agent.post('/api/admin/uploads').set('Origin', ORIGIN).attach('file', buf, { filename: `photo.${ext}`, contentType: 'application/octet-stream' });
      expect(res.status, JSON.stringify(res.body)).toBe(201);
      expect(res.body.data.url).toMatch(new RegExp(`^/uploads/[0-9a-f-]{36}\\.${ext}$`));
      const served = await request(app).get(res.body.data.url);
      expect(served.status).toBe(200);
      expect(served.headers['content-security-policy']).toBe("default-src 'none'; sandbox");
      expect(served.headers['x-content-type-options']).toBe('nosniff');
    }
    expect(readdirSync(uploadDir)).toHaveLength(3);
  });

  it.each([
    ['an .exe renamed to .jpg', exe, 'holiday.jpg', 'image/jpeg'],
    ['an .svg renamed to .jpg', svg, 'holiday.jpg', 'image/jpeg'],
    ['an .svg upload', svg, 'logo.svg', 'image/svg+xml'],
    ['HTML pretending to be PNG', Buffer.from('<html><script>alert(1)</script></html>'), 'x.png', 'image/png'],
  ])('rejects %s (400)', async (_label, buf, filename, contentType) => {
    const { app, uploadDir } = makeApp();
    const agent = await signedIn(app);
    const res = await agent.post('/api/admin/uploads').set('Origin', ORIGIN).attach('file', buf, { filename, contentType });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Only JPEG, PNG and WebP images are allowed');
    expect(readdirSync(uploadDir)).toHaveLength(0);
  });

  it('rejects files over 5 MB (413)', async () => {
    const { app, uploadDir } = makeApp();
    const agent = await signedIn(app);
    const big = Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024, 0)]);
    const res = await agent.post('/api/admin/uploads').set('Origin', ORIGIN).attach('file', big, { filename: 'big.png', contentType: 'image/png' });
    expect(res.status).toBe(413);
    expect(readdirSync(uploadDir)).toHaveLength(0);
  });

  it('neutralises a path-traversal filename: stored under a random name inside the upload dir', async () => {
    const { app, uploadDir } = makeApp();
    const agent = await signedIn(app);
    const res = await agent.post('/api/admin/uploads').set('Origin', ORIGIN).attach('file', png, { filename: '../../../evil.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.data.key).toMatch(/^[0-9a-f-]{36}\.png$/);
    expect(readdirSync(uploadDir)).toEqual([res.body.data.key]);
    expect(existsSync(join(uploadDir, '..', '..', '..', 'evil.png'))).toBe(false);
  });

  it('never serves anything but generated upload names (no traversal)', async () => {
    const { app } = makeApp();
    for (const path of ['/uploads/..%2f..%2fpackage.json', '/uploads/../package.json', '/uploads/%2e%2e/.env', '/uploads/.gitkeep', '/uploads/evil.svg']) {
      const res = await request(app).get(path);
      expect([400, 404]).toContain(res.status);
      expect(res.text).not.toContain('"name"');
    }
  });

  it('requires a file in the "file" field', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    expect((await agent.post('/api/admin/uploads').set('Origin', ORIGIN).field('note', 'x')).status).toBe(400);
  });
});

// ---------- text pages (client texts) ----------
describe('admin pages resource', () => {
  it('edits a client text page and the public page shows it; pages cannot be created or deleted', async () => {
    const { app } = makeApp();
    const agent = await signedIn(app);
    const list = await agent.get('/api/admin/pages');
    expect(list.status).toBe(200);
    const row = (list.body.data as { id: string; slug: string }[]).find((p) => p.slug === 'our-story');
    expect(row, 'our-story page row').toBeDefined();
    const original = (await agent.get(`/api/admin/pages/${row!.id}`)).body.data as { title: string; metaDescription: string; body: string; published: boolean };
    try {
      const edited = { ...original, body: `${original.body}\n\n## Admin edit check\n\nEdited from the admin.` };
      expect((await agent.put(`/api/admin/pages/${row!.id}`).set('Origin', ORIGIN).send(edited)).status).toBe(200);
      const pub = await request(app).get('/api/pages/our-story');
      expect(pub.body.data.body).toContain('## Admin edit check');

      expect((await agent.put(`/api/admin/pages/${row!.id}`).set('Origin', ORIGIN).send({ ...original, published: false })).status).toBe(200);
      expect((await request(app).get('/api/pages/our-story')).status).toBe(404);
    } finally {
      // Restore the verbatim text (test/client-text.test.ts checks it).
      expect((await agent.put(`/api/admin/pages/${row!.id}`).set('Origin', ORIGIN).send(original)).status).toBe(200);
    }
    expect((await request(app).get('/api/pages/our-story')).body.data.body).toBe(original.body);

    expect((await agent.post('/api/admin/pages').set('Origin', ORIGIN).send(original)).status).toBe(405);
    expect((await agent.delete(`/api/admin/pages/${row!.id}`).set('Origin', ORIGIN)).status).toBe(405);
  });
});