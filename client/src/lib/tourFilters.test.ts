import { describe, expect, it } from 'vitest';
import { activeFilterCount, readFilters, toApiQuery, withFilter } from './tourFilters';

describe('readFilters', () => {
  it('reads all valid filters from the URL', () => {
    const p = new URLSearchParams('category=SAFARI&park=serengeti&duration=4-7&style=MIDRANGE&budget=1500-3000');
    expect(readFilters(p)).toEqual({
      category: 'SAFARI',
      park: 'serengeti',
      duration: '4-7',
      style: 'MIDRANGE',
      budget: '1500-3000',
    });
  });

  it('drops unknown or malformed values', () => {
    const p = new URLSearchParams('category=CRUISE&park=Bad%20Slug&duration=99&style=cheap&budget=free&utm_source=x');
    expect(readFilters(p)).toEqual({});
  });
});

describe('toApiQuery', () => {
  it('maps duration buckets to day ranges', () => {
    expect(toApiQuery({ duration: '1-3' })).toEqual({ minDays: 1, maxDays: 3 });
    expect(toApiQuery({ duration: '4-7' })).toEqual({ minDays: 4, maxDays: 7 });
    expect(toApiQuery({ duration: '8-plus' })).toEqual({ minDays: 8 });
  });

  it('maps budget buckets to price ranges', () => {
    expect(toApiQuery({ budget: 'under-1500' })).toEqual({ maxPrice: 1499 });
    expect(toApiQuery({ budget: '1500-3000' })).toEqual({ minPrice: 1500, maxPrice: 3000 });
    expect(toApiQuery({ budget: 'over-3000' })).toEqual({ minPrice: 3001 });
  });

  it('passes park, style and category through and combines filters', () => {
    expect(toApiQuery({ park: 'tarangire', style: 'LUXURY', category: 'SAFARI', duration: '1-3' })).toEqual({
      park: 'tarangire',
      style: 'LUXURY',
      category: 'SAFARI',
      minDays: 1,
      maxDays: 3,
    });
  });

  it('returns an empty query with no filters', () => {
    expect(toApiQuery({})).toEqual({});
  });
});

describe('withFilter / activeFilterCount', () => {
  it('sets and clears a filter without touching others', () => {
    const p = new URLSearchParams('park=serengeti');
    const set = withFilter(p, 'style', 'LUXURY');
    expect(set.toString()).toBe('park=serengeti&style=LUXURY');
    expect(withFilter(set, 'park', '').toString()).toBe('style=LUXURY');
    expect(p.toString()).toBe('park=serengeti');
  });

  it('counts active filters', () => {
    expect(activeFilterCount({ park: 'serengeti', style: 'BUDGET' })).toBe(2);
    expect(activeFilterCount({})).toBe(0);
  });
});
