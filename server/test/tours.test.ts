import { describe, expect, it } from 'vitest';
import { api, type ListBody } from './helpers.ts';

interface TourItem {
  slug: string;
  category: string;
  style: string;
  durationDays: number;
  fromPriceUsd: number;
  parks: { slug: string }[];
}

const list = async (query = '') => {
  const res = await api().get(`/api/tours${query}`);
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  return res.body as ListBody<TourItem>;
};
const slugs = (body: ListBody<TourItem>) => body.data.map((t) => t.slug).sort();

describe('GET /api/tours', () => {
  it('lists all published seed tours with list fields only', async () => {
    const body = await list();
    expect(body.meta.count).toBe(7);
    const tour = body.data.find((t) => t.slug === 'serengeti-6-day-safari');
    expect(tour).toMatchObject({ fromPriceUsd: 3850, durationDays: 6, category: 'SAFARI' });
    expect(tour).not.toHaveProperty('itinerary');
    expect(tour).not.toHaveProperty('id');
  });

  describe('filters', () => {
    it('filters by duration range', async () => {
      const body = await list('?minDays=6&maxDays=6');
      expect(slugs(body)).toEqual(['serengeti-6-day-safari', 'zanzibar-6-day-escape']);
      for (const t of (await list('?maxDays=3')).data) expect(t.durationDays).toBeLessThanOrEqual(3);
      for (const t of (await list('?minDays=8')).data) expect(t.durationDays).toBeGreaterThanOrEqual(8);
    });

    it('filters by park', async () => {
      const body = await list('?park=serengeti');
      expect(slugs(body)).toEqual(['safari-and-zanzibar-combo', 'serengeti-6-day-safari']);
      for (const t of body.data) expect(t.parks.map((p) => p.slug)).toContain('serengeti');
    });

    it('filters by budget (price range)', async () => {
      const body = await list('?maxPrice=1300');
      expect(slugs(body)).toEqual(['ngorongoro-crater-day-safari', 'tarangire-safari']);
      for (const t of (await list('?minPrice=2500')).data) expect(t.fromPriceUsd).toBeGreaterThanOrEqual(2500);
    });

    it('filters by style', async () => {
      expect((await list('?style=MIDRANGE')).meta.count).toBe(7);
      expect((await list('?style=LUXURY')).meta.count).toBe(0);
    });

    it('combines filters', async () => {
      const body = await list('?category=SAFARI&park=tarangire&maxDays=3&style=MIDRANGE&maxPrice=2000');
      expect(slugs(body)).toEqual(['tarangire-safari']);
    });

    it('filters by category, featured and limit', async () => {
      expect(slugs(await list('?category=KILIMANJARO'))).toEqual(['kilimanjaro-lemosho-8-day']);
      expect((await list('?featured=true')).meta.count).toBe(6);
      expect((await list('?limit=2')).meta.count).toBe(2);
    });

    it('treats empty values as absent', async () => {
      expect((await list('?style=&park=&maxPrice=')).meta.count).toBe(7);
    });
  });

  describe('validation', () => {
    it.each([
      ['?style=CHEAP'],
      ['?category=CRUISE'],
      ['?minDays=abc'],
      ['?minDays=0'],
      ['?minDays=9&maxDays=3'],
      ['?minPrice=5000&maxPrice=100'],
      ['?park=Not%20A%20Slug'],
      ['?limit=1000'],
      ['?style=LUXURY&style=BUDGET'],
    ])('rejects %s with 400', async (query) => {
      const res = await api().get(`/api/tours${query}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation failed');
    });
  });
});

describe('GET /api/tours/:slug', () => {
  it('returns full tour detail', async () => {
    const res = await api().get('/api/tours/kilimanjaro-lemosho-8-day');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ slug: 'kilimanjaro-lemosho-8-day', route: { slug: 'lemosho' } });
    expect(res.body.data.itinerary).toHaveLength(8);
    expect(res.body.data.faqs.length).toBeGreaterThan(0);
    expect(res.body.data).not.toHaveProperty('id');
  });

  it('returns 404 JSON for an unknown slug', async () => {
    const res = await api().get('/api/tours/no-such-tour');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Tour not found' });
  });

  it('returns 400 for a malformed slug', async () => {
    expect((await api().get('/api/tours/Bad_Slug!')).status).toBe(400);
  });
});
