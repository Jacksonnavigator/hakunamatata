import { describe, expect, it } from 'vitest';
import { api } from './helpers.ts';
import { routes as seedRoutes } from '../prisma/seed-data/tours.ts';

describe('GET /api/kilimanjaro/routes', () => {
  it('lists the 5 routes', async () => {
    const res = await api().get('/api/kilimanjaro/routes');
    expect(res.status).toBe(200);
    expect(res.body.meta.count).toBe(5);
  });

  it('rejects unknown query parameters with 400', async () => {
    expect((await api().get('/api/kilimanjaro/routes?sort=height')).status).toBe(400);
  });
});

describe('GET /api/kilimanjaro/routes/:slug', () => {
  it.each(seedRoutes.map((r) => [r.slug]))('returns %s', async (slug) => {
    const res = await api().get(`/api/kilimanjaro/routes/${slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(slug);
    expect(res.body.data.packingList.length).toBeGreaterThan(0);
  });

  it('includes tours on the route', async () => {
    const res = await api().get('/api/kilimanjaro/routes/lemosho');
    expect(res.body.data.tours.map((t: { slug: string }) => t.slug)).toEqual(['kilimanjaro-lemosho-8-day']);
  });

  it('returns 404 for an unknown route and 400 for a malformed one', async () => {
    const missing = await api().get('/api/kilimanjaro/routes/umbwe-express');
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ error: 'Route not found' });
    expect((await api().get('/api/kilimanjaro/routes/UMBWE')).status).toBe(400);
  });
});

describe('GET /api/testimonials', () => {
  it('returns published testimonials flagged as placeholders', async () => {
    const res = await api().get('/api/testimonials');
    expect(res.status).toBe(200);
    expect(res.body.meta.count).toBe(3);
    for (const t of res.body.data) expect(t.isPlaceholder).toBe(true);
  });

  it('applies limit and validates it', async () => {
    expect((await api().get('/api/testimonials?limit=1')).body.meta.count).toBe(1);
    expect((await api().get('/api/testimonials?limit=0')).status).toBe(400);
    expect((await api().get('/api/testimonials?limit=many')).status).toBe(400);
  });
});

describe('GET /api/pages/:slug', () => {
  it.each([['home'], ['safaris'], ['parks'], ['kilimanjaro'], ['zanzibar'], ['rate-guide'], ['plan-my-safari'], ['book']])('returns %s', async (slug) => {
    const res = await api().get(`/api/pages/${slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ slug });
    expect(res.body.data.metaDescription.length).toBeGreaterThan(20);
  });

  it('provides the Zanzibar section anchors used by the navigation', async () => {
    const res = await api().get('/api/pages/zanzibar');
    expect(res.body.data.sections.map((s: { id: string }) => s.id)).toEqual(expect.arrayContaining(['stone-town', 'beaches', 'mnemba', 'jozani']));
  });

  it('returns 404 for unknown pages, including prototype keys', async () => {
    expect((await api().get('/api/pages/careers')).status).toBe(404);
    expect((await api().get('/api/pages/constructor')).status).toBe(404);
  });

  it('returns 400 for a malformed slug', async () => {
    expect((await api().get('/api/pages/Home')).status).toBe(400);
  });
});
