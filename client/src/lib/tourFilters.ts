// Safari list filters: URL search params <-> API query. Pure functions, unit tested.
import type { TourCategory, TourStyle } from './types';

export interface FilterOption {
  value: string;
  label: string;
}

export const durationOptions = [
  { value: 'day-trip', label: 'Day trips (1 day)', minDays: 1, maxDays: 1 },
  { value: '1-3', label: '1 to 3 days', minDays: 1, maxDays: 3 },
  { value: '4-7', label: '4 to 7 days', minDays: 4, maxDays: 7 },
  { value: '8-plus', label: '8 days or more', minDays: 8, maxDays: undefined },
] as const;

export const budgetOptions = [
  { value: 'under-1500', label: 'Under $1,500', minPrice: undefined, maxPrice: 1499 },
  { value: '1500-3000', label: '$1,500 to $3,000', minPrice: 1500, maxPrice: 3000 },
  { value: 'over-3000', label: 'Over $3,000', minPrice: 3001, maxPrice: undefined },
] as const;

export const styleOptions: { value: TourStyle; label: string }[] = [
  { value: 'BUDGET', label: 'Budget' },
  { value: 'MIDRANGE', label: 'Mid-range' },
  { value: 'LUXURY', label: 'Luxury' },
];

export const categoryOptions: { value: TourCategory; label: string }[] = [
  { value: 'SAFARI', label: 'Safari' },
  { value: 'KILIMANJARO', label: 'Kilimanjaro' },
  { value: 'ZANZIBAR', label: 'Zanzibar' },
  { value: 'COMBO', label: 'Safari & beach' },
];

export const FILTER_KEYS = ['category', 'park', 'duration', 'style', 'budget'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type FilterState = Partial<Record<FilterKey, string>>;

export interface TourApiQuery {
  category?: string;
  park?: string;
  style?: string;
  minDays?: number;
  maxDays?: number;
  minPrice?: number;
  maxPrice?: number;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Reads filters from the URL, dropping unknown or malformed values so a bad link never errors. */
export function readFilters(params: URLSearchParams): FilterState {
  const state: FilterState = {};
  const category = params.get('category');
  if (category && categoryOptions.some((o) => o.value === category)) state.category = category;
  const park = params.get('park');
  if (park && SLUG.test(park)) state.park = park;
  const duration = params.get('duration');
  if (duration && durationOptions.some((o) => o.value === duration)) state.duration = duration;
  const style = params.get('style');
  if (style && styleOptions.some((o) => o.value === style)) state.style = style;
  const budget = params.get('budget');
  if (budget && budgetOptions.some((o) => o.value === budget)) state.budget = budget;
  return state;
}

/** Converts UI filter state to the /api/tours query. */
export function toApiQuery(state: FilterState): TourApiQuery {
  const q: TourApiQuery = {};
  if (state.category) q.category = state.category;
  if (state.park) q.park = state.park;
  if (state.style) q.style = state.style;
  const d = durationOptions.find((o) => o.value === state.duration);
  if (d) {
    q.minDays = d.minDays;
    if (d.maxDays !== undefined) q.maxDays = d.maxDays;
  }
  const b = budgetOptions.find((o) => o.value === state.budget);
  if (b) {
    if (b.minPrice !== undefined) q.minPrice = b.minPrice;
    if (b.maxPrice !== undefined) q.maxPrice = b.maxPrice;
  }
  return q;
}

/** Returns new search params with one filter changed (empty value removes it). */
export function withFilter(params: URLSearchParams, key: FilterKey, value: string): URLSearchParams {
  const next = new URLSearchParams(params);
  if (value) next.set(key, value);
  else next.delete(key);
  return next;
}

export const activeFilterCount = (state: FilterState): number => Object.values(state).filter(Boolean).length;
