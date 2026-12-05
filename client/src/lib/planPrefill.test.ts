import { describe, expect, it } from 'vitest';
import { monthLabel, plannerHref, prefillMessage, readPlanPrefill, upcomingMonths } from './planPrefill';

const now = new Date(Date.UTC(2026, 11, 5)); // 5 December 2026

describe('plan prefill', () => {
  it('lists upcoming months from the current one', () => {
    expect(upcomingMonths(3, now)).toEqual(['2026-12', '2027-01', '2027-02']);
  });

  it('reads a valid interest and month', () => {
    expect(readPlanPrefill(new URLSearchParams('interest=KILIMANJARO&month=2027-01'), now)).toEqual({ interest: 'KILIMANJARO', month: '2027-01' });
  });

  it('ignores unknown interests, past or malformed months', () => {
    expect(readPlanPrefill(new URLSearchParams('interest=CRUISE&month=2026-01'), now)).toEqual({});
    expect(readPlanPrefill(new URLSearchParams('month=2027-13'), now)).toEqual({});
    expect(readPlanPrefill(new URLSearchParams('month=<script>'), now)).toEqual({});
  });

  it('formats the month and message', () => {
    expect(monthLabel('2027-01')).toBe('January 2027');
    expect(prefillMessage({ month: '2027-01' })).toBe('I would like to travel in January 2027.');
    expect(prefillMessage({})).toBe('');
  });

  it('builds the planner link', () => {
    expect(plannerHref('SAFARI', '2027-03')).toBe('/plan-my-safari?interest=SAFARI&month=2027-03');
  });
});
