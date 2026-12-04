import { describe, expect, it } from 'vitest';
import { bookingTotals, categoryForInterests, estimateRange, type RateRow } from '../src/shared/estimate.ts';
import { rates as seedRates } from '../prisma/seed-data/misc.ts';

// The seed rate data the site ships with; expected values below are worked out by hand from it.
const rates: RateRow[] = seedRates;
const rate = (category: string, style: string, month: number) =>
  seedRates.find((r) => r.category === category && r.style === style && r.months.includes(month))!.pricePerPersonDayUsd;

describe('estimateRange matches the seasonal rate data', () => {
  it('scenario 1: 6-day mid-range safari in August (peak), 2 adults', () => {
    expect(rate('SAFARI', 'MIDRANGE', 8)).toBe(540);
    // 540/day x 6 days x 2 adults = 6,480 -> range 0.9x floor10 / 1.15x ceil10
    const e = estimateRange(
      { arrivalDate: '2027-08-01', departureDate: '2027-08-06', adults: 2, children: 0, interests: ['SAFARI'], accommodation: 'MIDRANGE' },
      rates,
    );
    expect(e).toEqual({ category: 'SAFARI', days: 6, perPersonUsd: 3240, travellerUnits: 2, lowUsd: 5830, highUsd: 7460 });
  });

  it('scenario 2: solo luxury Zanzibar in the green season (low), solo supplement applies', () => {
    expect(rate('ZANZIBAR', 'LUXURY', 4)).toBe(520);
    // 520 x 5 days = 2,600 x 1.3 solo = 3,380 -> 3,042 floor10 = 3,040 ; 3,887 ceil10 = 3,890
    const e = estimateRange(
      { arrivalDate: '2027-04-28', departureDate: '2027-05-02', adults: 1, children: 0, interests: ['ZANZIBAR'], accommodation: 'LUXURY' },
      rates,
    );
    expect(e).toMatchObject({ category: 'ZANZIBAR', days: 5, perPersonUsd: 2600, lowUsd: 3040, highUsd: 3890 });
  });

  it('scenario 3: budget safari + beach combo spanning high and peak seasons, family of 4', () => {
    expect(rate('COMBO', 'BUDGET', 6)).toBe(260);
    expect(rate('COMBO', 'BUDGET', 7)).toBe(310);
    // Jun 28-30 at 260 + Jul 1-3 at 310 = 1,710 per person; 2 adults + 2 children x 0.5 = 3 units -> 5,130
    // 4,617 floor10 = 4,610 ; 5,899.5 ceil10 = 5,900
    const e = estimateRange(
      { arrivalDate: '2027-06-28', departureDate: '2027-07-03', adults: 2, children: 2, interests: ['SAFARI', 'ZANZIBAR'], accommodation: 'BUDGET' },
      rates,
    );
    expect(e).toMatchObject({ category: 'COMBO', days: 6, perPersonUsd: 1710, travellerUnits: 3, lowUsd: 4610, highUsd: 5900 });
  });

  it('scenario 4: Kilimanjaro only uses the Kilimanjaro table', () => {
    // 8 days in January (high) at 290 x 2 adults = 4,640 -> 4,176 -> 4,170 ; 5,336 -> 5,340
    const e = estimateRange(
      { arrivalDate: '2027-01-10', departureDate: '2027-01-17', adults: 2, children: 0, interests: ['KILIMANJARO'], accommodation: 'MIDRANGE' },
      rates,
    );
    expect(e).toMatchObject({ category: 'KILIMANJARO', days: 8, lowUsd: 4170, highUsd: 5340 });
  });

  it('returns null for incomplete or inverted input', () => {
    const base = { arrivalDate: '2027-08-06', departureDate: '2027-08-01', adults: 2, children: 0, interests: ['SAFARI'], accommodation: 'MIDRANGE' as const };
    expect(estimateRange(base, rates)).toBeNull();
    expect(estimateRange({ ...base, departureDate: '2027-08-10', interests: [] }, rates)).toBeNull();
    expect(estimateRange({ ...base, departureDate: '2027-08-10' }, [])).toBeNull();
  });
});

describe('categoryForInterests', () => {
  it.each([
    [['SAFARI'], 'SAFARI'],
    [['KILIMANJARO'], 'KILIMANJARO'],
    [['KILIMANJARO', 'SAFARI'], 'SAFARI'],
    [['ZANZIBAR'], 'ZANZIBAR'],
    [['BIRDING', 'ZANZIBAR'], 'COMBO'],
    [['CULTURE'], 'SAFARI'],
  ])('%j -> %s', (interests, expected) => {
    expect(categoryForInterests(interests)).toBe(expected);
  });
});

describe('bookingTotals', () => {
  it('charges children at half rate and a 30% deposit', () => {
    expect(bookingTotals(3850, 2, 1)).toEqual({ totalUsd: 9625, depositUsd: 2888 });
  });
});
