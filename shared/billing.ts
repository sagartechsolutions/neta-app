// Plans and billing: where an office stands, used by the worker (guard, limits) and the app (banner, Plan page).
//   free     never ends (the demo office, or a free plan given by admin without an end date)
//   trial    free trial, until plan_until
//   active   a paid (or admin-given) plan, until plan_until
//   grace    plan_until has passed, but fewer than graceDays ago: everything still works, the app asks to renew
//   expired  after the grace days: the office can open and read everything and renew, but not add or change anything
export type PlanState = 'free' | 'trial' | 'active' | 'grace' | 'expired';

export const DEFAULT_GRACE_DAYS = 7;

/** Days from date a to date b (YYYY-MM-DD), b - a. */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
}

export function planState(plan: string | null | undefined, until: string | null | undefined, today: string, graceDays = DEFAULT_GRACE_DAYS): { state: PlanState; daysLeft: number | null } {
  if (plan === 'free' || !until) return { state: 'free', daysLeft: null };
  const d = until.slice(0, 10);
  const left = daysBetween(today, d);
  if (left >= 0) return { state: plan === 'trial' ? 'trial' : 'active', daysLeft: left };
  if (-left <= graceDays) return { state: 'grace', daysLeft: graceDays + left };
  return { state: 'expired', daysLeft: 0 };
}

/** The plan that fits a position, suggested on the Plan page and used for the trial's limits. */
export function planForLevel(level: string | null | undefined): string {
  switch (level) {
    case 'sarpanch': case 'gram_panchayat_member': return 'gram';
    case 'mayor': return 'city';
    case 'mla': case 'mlc': return 'mla';
    case 'mp': case 'minister': return 'mp';
    default: return 'taluka';
  }
}
