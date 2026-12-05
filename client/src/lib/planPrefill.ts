// Prefill for Plan My Safari from the home hero planner: /plan-my-safari?interest=SAFARI&month=2027-01
// Pure functions (unit tested). Unknown or malformed values are ignored.

export const PLANNER_INTERESTS = ['SAFARI', 'KILIMANJARO'] as const;
export type PlannerInterest = (typeof PLANNER_INTERESTS)[number];

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** "2027-01" -> "January 2027" */
export const monthLabel = (ym: string) => {
  const m = MONTH.exec(ym);
  if (!m) return ym;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
};

/** The next `count` months starting with the current one, as YYYY-MM. */
export function upcomingMonths(count = 18, from = new Date()): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export interface PlanPrefill {
  interest?: PlannerInterest;
  month?: string;
}

/** Reads the planner choices; the month must be one of the next 24 months. */
export function readPlanPrefill(params: URLSearchParams, now = new Date()): PlanPrefill {
  const out: PlanPrefill = {};
  const interest = params.get('interest');
  if (interest && (PLANNER_INTERESTS as readonly string[]).includes(interest)) out.interest = interest as PlannerInterest;
  const month = params.get('month');
  if (month && upcomingMonths(24, now).includes(month)) out.month = month;
  return out;
}

/** Message text for the form's free-text field. */
export const prefillMessage = (p: PlanPrefill) => (p.month ? `I would like to travel in ${monthLabel(p.month)}.` : '');

/** Planner link from the home hero. */
export const plannerHref = (interest: PlannerInterest, month: string) =>
  `/plan-my-safari?${new URLSearchParams({ interest, month }).toString()}`;
