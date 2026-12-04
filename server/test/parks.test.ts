import { describe, expect, it } from 'vitest';
import { api, type ListBody } from './helpers.ts';
import { parks as seedParks } from '../prisma/seed-data/parks.ts';

interface ParkItem {
  slug: string;
  circuit: string;
  type: string;
}

describe('GET /api/parks', () => {
  it('lists 22 national parks plus Ngorongoro Conservation Area', async () => {
    const res = await api().get('/api/parks');
    expect(res.status).toBe(200);
    const body = res.body as ListBody<ParkItem>;
    expect(body.meta.count).toBe(23);
    expect(body.data.filter((p) => p.type === 'NATIONAL_PARK')).toHaveLength(22);
    expect(body.data.find((p) => p.slug === 'ngorongoro')?.type).toBe('CONSERVATION_AREA');
  });

  it('filters by circuit', async () => {
    const res = await api().get('/api/parks?circuit=WESTERN');
    expect(res.status).toBe(200);
    const body = res.body as ListBody<ParkItem>;
    expect(body.meta.count).toBeGreaterThan(0);
    for (const p of body.data) expect(p.circuit).toBe('WESTERN');
  });

  it('rejects an unknown circuit with 400', async () => {
    expect((await api().get('/api/parks?circuit=EASTERN')).status).toBe(400);
  });
});

describe('GET /api/parks/:slug', () => {
  it.each(seedParks.map((p) => [p.slug]))('returns %s', async (slug) => {
    const res = await api().get(`/api/parks/${slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(slug);
    expect(Array.isArray(res.body.data.wildlife)).toBe(true);
  });

  it('includes published tours that visit the park', async () => {
    const res = await api().get('/api/parks/serengeti');
    const tourSlugs = (res.body.data.tours as { slug: string }[]).map((t) => t.slug).sort();
    expect(tourSlugs).toEqual(['safari-and-zanzibar-combo', 'serengeti-6-day-safari']);
  });

  it('returns 404 JSON for an unknown slug', async () => {
    const res = await api().get('/api/parks/atlantis');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Park not found' });
  });

  it('returns 400 for a malformed slug', async () => {
    expect((await api().get('/api/parks/--')).status).toBe(400);
  });
});
