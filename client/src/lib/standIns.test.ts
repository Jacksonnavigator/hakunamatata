import { describe, expect, it } from 'vitest';
import { choosePhoto, standInsFor } from './standIns';

const withAlt = (...keys: string[]) => (s: string) => (keys.includes(s) ? { alt: `photo of ${s}` } : undefined);

describe('standInsFor', () => {
  it('gives a tour the parks it visits, in sort order, and nothing else', () => {
    const ctx = { category: 'SAFARI', parks: [{ slug: 'tarangire' }, { slug: 'lake-manyara' }] };
    expect(standInsFor('/images/tours/tarangire-safari.svg', ctx)).toEqual(['/images/parks/tarangire.svg', '/images/parks/lake-manyara.svg']);
  });

  it('gives a Zanzibar tour only Zanzibar photos', () => {
    const list = standInsFor('/images/tours/zanzibar-6-day-escape-1.svg', { category: 'ZANZIBAR', parks: [] });
    expect(list.length).toBeGreaterThan(0);
    for (const s of list) expect(s).toMatch(/zanzibar/);
  });

  it('uses the Shira Plateau only for routes that cross it', () => {
    const shira = '/images/tours/kilimanjaro-lemosho-8-day.svg';
    expect(standInsFor('/images/kilimanjaro/lemosho.svg')[0]).toBe(shira);
    expect(standInsFor('/images/kilimanjaro/machame.svg')[0]).toBe(shira);
    for (const route of ['marangu', 'rongai']) {
      const list = standInsFor(`/images/kilimanjaro/${route}.svg`);
      expect(list).not.toContain(shira);
      expect(list).toEqual(['/images/parks/kilimanjaro.svg', '/images/pages/kilimanjaro.svg']);
    }
  });

  it('gives a Kilimanjaro tour its route first', () => {
    const list = standInsFor('/images/tours/kilimanjaro-lemosho-8-day-1.svg', { category: 'KILIMANJARO', route: { slug: 'lemosho' }, parks: [{ slug: 'kilimanjaro' }] });
    expect(list[0]).toBe('/images/kilimanjaro/lemosho.svg');
    for (const s of list) expect(s).toMatch(/kilimanjaro|lemosho/);
  });

  it('maps blog posts to their category photo, and unknown categories to nothing', () => {
    expect(standInsFor('/images/blog/x.svg', { category: 'Kilimanjaro' })).toEqual(['/images/pages/kilimanjaro.svg']);
    expect(standInsFor('/images/blog/x.svg', { category: 'Zanzibar' })).toEqual(['/images/pages/zanzibar.svg']);
    expect(standInsFor('/images/blog/x.svg', { category: 'Safari Tips' })).toEqual(['/images/pages/safaris.svg']);
    expect(standInsFor('/images/blog/x.svg', { category: 'Recipes' })).toEqual([]);
  });

  it('keeps Zanzibar items on Zanzibar and circuits on their own parks', () => {
    for (const item of ['beaches', 'jozani', 'mnemba', 'stone-town']) {
      for (const s of standInsFor(`/images/pages/zanzibar-${item}.svg`)) expect(s).toMatch(/zanzibar/);
    }
    expect(standInsFor('/images/pages/southern-circuit.svg')).not.toContain('/images/parks/serengeti.svg');
    expect(standInsFor('/images/pages/northern-circuit.svg')).not.toContain('/images/parks/nyerere.svg');
  });

  it('never gives a park another park’s photo', () => {
    expect(standInsFor('/images/parks/mikumi.svg')).toEqual([]);
    expect(standInsFor('/images/parks/rubondo-island.svg')).toEqual([]);
  });

  it('gives company pages a landscape until the client’s own photos arrive', () => {
    expect(standInsFor('/images/pages/about.svg')).toEqual(['/images/pages/contact.svg']);
    expect(standInsFor('/images/pages/camping-safaris.svg')).toEqual(['/images/parks/serengeti.svg']);
  });
});

describe('choosePhoto', () => {
  it('prefers the slot’s own photo', () => {
    expect(choosePhoto('/images/kilimanjaro/lemosho.svg', undefined, withAlt('/images/kilimanjaro/lemosho.svg', '/images/parks/kilimanjaro.svg'))).toBe('/images/kilimanjaro/lemosho.svg');
  });

  it('uses only stand-ins whose photo has its own alt text', () => {
    const photo = (s: string) => (s === '/images/parks/kilimanjaro.svg' ? {} : s === '/images/pages/kilimanjaro.svg' ? { alt: 'Kibo above Moshi' } : undefined);
    expect(choosePhoto('/images/kilimanjaro/marangu.svg', undefined, photo)).toBe('/images/pages/kilimanjaro.svg');
  });

  it('skips photos already shown and falls back to the SVG', () => {
    const ctx = { category: 'SAFARI', parks: [{ slug: 'ngorongoro' }] };
    const photo = withAlt('/images/parks/ngorongoro.svg');
    expect(choosePhoto('/images/tours/ngorongoro-crater-day-safari-1.svg', ctx, photo)).toBe('/images/parks/ngorongoro.svg');
    expect(choosePhoto('/images/tours/ngorongoro-crater-day-safari-2.svg', ctx, photo, new Set(['/images/parks/ngorongoro.svg']))).toBe(
      '/images/tours/ngorongoro-crater-day-safari-2.svg',
    );
  });
});
