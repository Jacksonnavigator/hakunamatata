// Instant quote estimate, shared by the client (live preview) and the server (stored with the enquiry).
// The server always recomputes; the client's number is never trusted.
// TODO: confirm with client — all pricing factors below are placeholders (see CONTENT_TODO.md).

export type RateCategory = 'SAFARI' | 'KILIMANJARO' | 'ZANZIBAR' | 'COMBO';
export type RateStyle = 'BUDGET' | 'MIDRANGE' | 'LUXURY';

export interface RateRow {
  category: RateCategory;
  style: RateStyle;
  /** months (1-12) this rate applies to */
  months: number[];
  pricePerPersonDayUsd: number;
}

export const PRICING = {
  /** Children (under 16) pay this share of the adult rate. */
  childFactor: 0.5,
  /** Rates assume 2 sharing; a single traveller pays this multiple. */
  soloSupplement: 1.3,
  /** Shown range around the computed figure. */
  rangeLow: 0.9,
  rangeHigh: 1.15,
  /** Deposit share of a booking's estimated total. */
  depositPercent: 30,
} as const;

/** Picks the rate table for the chosen interests. */
export function categoryForInterests(interests: readonly string[]): RateCategory {
  const has = (i: string) => interests.includes(i);
  const safariLike = has('SAFARI') || has('WALKING') || has('BIRDING') || has('CULTURE');
  if (has('ZANZIBAR') && (safariLike || has('KILIMANJARO'))) return 'COMBO';
  if (has('ZANZIBAR')) return 'ZANZIBAR';
  if (has('KILIMANJARO') && !safariLike) return 'KILIMANJARO';
  return 'SAFARI';
}

export interface EstimateInput {
  arrivalDate: string;
  departureDate: string;
  adults: number;
  children: number;
  interests: readonly string[];
  accommodation: RateStyle;
}

export interface Estimate {
  category: RateCategory;
  days: number;
  /** sum of daily per-person rates across the trip, before traveller factors */
  perPersonUsd: number;
  travellerUnits: number;
  lowUsd: number;
  highUsd: number;
}

const DAY_MS = 86_400_000;

/**
 * Sums the seasonal daily rate for each day of the trip (so trips spanning seasons are priced per day),
 * multiplies by travellers, and returns a rounded range. Returns null if inputs are incomplete or a
 * month has no rate.
 */
export function estimateRange(input: EstimateInput, rates: readonly RateRow[]): Estimate | null {
  const start = Date.parse(`${input.arrivalDate}T00:00:00Z`);
  const end = Date.parse(`${input.departureDate}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
  if (!Number.isInteger(input.adults) || input.adults < 1 || !Number.isInteger(input.children) || input.children < 0) return null;
  if (input.interests.length === 0) return null;

  const category = categoryForInterests(input.interests);
  const table = rates.filter((r) => r.category === category && r.style === input.accommodation);
  const days = Math.round((end - start) / DAY_MS) + 1;
  if (days > 366) return null;

  let perPersonUsd = 0;
  for (let i = 0; i < days; i++) {
    const month = new Date(start + i * DAY_MS).getUTCMonth() + 1;
    const rate = table.find((r) => r.months.includes(month));
    if (!rate) return null;
    perPersonUsd += rate.pricePerPersonDayUsd;
  }

  const travellerUnits = input.adults + input.children * PRICING.childFactor;
  const solo = input.adults === 1 && input.children === 0 ? PRICING.soloSupplement : 1;
  const total = perPersonUsd * travellerUnits * solo;
  return {
    category,
    days,
    perPersonUsd,
    travellerUnits,
    lowUsd: Math.floor((total * PRICING.rangeLow) / 10) * 10,
    highUsd: Math.ceil((total * PRICING.rangeHigh) / 10) * 10,
  };
}

/** Booking total from a tour's "from" price, and the deposit due. */
export function bookingTotals(fromPriceUsd: number, adults: number, children: number): { totalUsd: number; depositUsd: number } {
  const totalUsd = Math.round(fromPriceUsd * (adults + children * PRICING.childFactor));
  return { totalUsd, depositUsd: Math.round((totalUsd * PRICING.depositPercent) / 100) };
}
