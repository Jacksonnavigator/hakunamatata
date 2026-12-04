import type { Circuit, ParkType, TourCategory, TourStyle } from './types';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const formatUsd = (n: number): string => usd.format(n);

export const formatDays = (n: number): string => `${n} ${n === 1 ? 'day' : 'days'}`;

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export const styleLabel: Record<TourStyle, string> = { BUDGET: 'Budget', MIDRANGE: 'Mid-range', LUXURY: 'Luxury' };

export const categoryLabel: Record<TourCategory, string> = {
  SAFARI: 'Safari',
  KILIMANJARO: 'Kilimanjaro',
  ZANZIBAR: 'Zanzibar',
  COMBO: 'Safari & beach',
};

export const circuitLabel: Record<Circuit, string> = {
  NORTHERN: 'Northern Circuit',
  SOUTHERN: 'Southern Circuit',
  WESTERN: 'Western Circuit',
  COASTAL: 'Coastal',
};

export const parkTypeLabel: Record<ParkType, string> = {
  NATIONAL_PARK: 'National park',
  CONSERVATION_AREA: 'Conservation area',
  GAME_RESERVE: 'Game reserve',
  MARINE_RESERVE: 'Marine reserve',
};

/** Splits a plain-text body into paragraphs on blank lines. */
export const paragraphs = (text: string): string[] =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
