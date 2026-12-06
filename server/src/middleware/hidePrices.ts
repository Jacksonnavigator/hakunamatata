// While SHOW_PRICES is off, no price or money amount leaves the public API. Routes already avoid
// computing or sending prices in that mode; this filter is the safety net that also covers fields
// added later. Admin routes are not filtered (the team still manages prices there).
import type { RequestHandler } from 'express';
import type { Env } from '../config/env.ts';

/** Response fields that carry prices, estimates or payment amounts. */
export const PRICE_KEYS = new Set([
  'fromPriceUsd',
  'priceConfirmed',
  'pricePerPersonDayUsd',
  'totalEstimateUsd',
  'depositUsd',
  'depositPercent',
  'estimate',
  'estimateLowUsd',
  'estimateHighUsd',
  'bankTransfer',
  'cardPayments',
]);

/** Copy of `value` without price fields, at any depth. */
export function stripPrices(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPrices);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).filter(([k]) => !PRICE_KEYS.has(k)).map(([k, v]) => [k, stripPrices(v)]));
  }
  return value;
}

/** Price query parameters are ignored too, so results cannot be probed by price. */
const PRICE_QUERY = ['minPrice', 'maxPrice', 'budget'];

export function hidePrices(env: Env): RequestHandler {
  return (req, res, next) => {
    if (env.SHOW_PRICES || req.path.startsWith('/admin')) return next();
    for (const k of PRICE_QUERY) delete (req.query as Record<string, unknown>)[k];
    const json = res.json.bind(res);
    res.json = (body: unknown) => json(stripPrices(body));
    next();
  };
}
