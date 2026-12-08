import { describe, expect, it } from 'vitest';
import { parks } from '../prisma/seed-data/parks.ts';
import { routes, tours } from '../prisma/seed-data/tours.ts';
import { DRAFT, STAND_IN, hasStandInDays, parkCopy, routeCopy, tourCopy, withTourDays } from '../prisma/seed-data/longform.ts';
import { stripDraftText } from '../src/middleware/hideDrafts.ts';

describe('long-form draft copy', () => {
  it('covers every tour, route and park, and each description carries the draft marker', () => {
    expect(Object.keys(tourCopy).sort()).toEqual(tours.map((t) => t.slug).sort());
    expect(Object.keys(routeCopy).sort()).toEqual(routes.map((r) => r.slug).sort());
    expect(Object.keys(parkCopy).sort()).toEqual(parks.map((p) => p.slug).sort());
    for (const d of [...Object.values(tourCopy).map((t) => t.description), ...Object.values(routeCopy).map((r) => r.description), ...Object.values(parkCopy)]) {
      expect(d.startsWith(DRAFT)).toBe(true);
      expect(d.split('\n\n').length).toBeGreaterThanOrEqual(3);
    }
  });

  it('has one draft day per itinerary day, and replaces every stand-in', () => {
    for (const t of tours) {
      expect(tourCopy[t.slug]!.days.length, t.slug).toBe(t.itinerary.length);
      expect(hasStandInDays(t.itinerary), t.slug).toBe(true);
      const days = withTourDays(t.slug, t.itinerary);
      expect(hasStandInDays(days), t.slug).toBe(false);
      expect(days.map((d) => d.title)).toEqual(t.itinerary.map((d) => d.title));
    }
  });

  it('route itineraries are numbered from day 1 and fit the route length', () => {
    for (const r of routes) {
      const days = routeCopy[r.slug]!.itinerary;
      expect(days.map((d) => d.day)).toEqual(days.map((_, i) => i + 1));
      expect(days.length).toBeGreaterThanOrEqual(r.minDays);
      expect(days.length).toBeLessThanOrEqual(r.maxDays);
    }
  });

  it('survives the share-mode draft filter untouched apart from the marker', () => {
    const all = [
      ...Object.values(parkCopy),
      ...Object.values(routeCopy).flatMap((r) => [r.description, ...r.itinerary.map((d) => d.description)]),
      ...Object.values(tourCopy).flatMap((t) => [t.description, ...t.days.flatMap((d) => [d.description, d.accommodation ?? '', d.meals ?? ''])]),
    ];
    for (const s of all) {
      expect(stripDraftText(s)).toBe(s.replace(/\[Draft\]\s*/g, ''));
      expect(STAND_IN.test(s)).toBe(false);
    }
  });
});
