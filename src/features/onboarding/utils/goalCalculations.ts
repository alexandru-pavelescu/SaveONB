import { FinancialProfile, Goal } from '../../../types/onboarding';

/** Future value of a recurring monthly contribution at a given annual interest rate. */
export function calcProjectedValue(
  monthly: number,
  months: number,
  annualRate: number
): number {
  if (monthly <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r);
}

/** Monthly contribution needed to reach targetAmount in `months` months. */
export function calcMonthlyContributionNeeded(
  targetAmount: number,
  months: number,
  annualRate: number
): number {
  if (months <= 0) return targetAmount;
  const r = annualRate / 12 / 100;
  if (r === 0) return targetAmount / months;
  return (targetAmount * r) / (Math.pow(1 + r, months) - 1);
}

/** Number of months to reach targetAmount with a fixed monthly contribution. */
export function calcMonthsToGoal(
  targetAmount: number,
  monthly: number,
  annualRate: number
): number {
  if (monthly <= 0) return Infinity;
  const r = annualRate / 12 / 100;
  if (r === 0) return Math.ceil(targetAmount / monthly);
  return Math.ceil(Math.log((targetAmount * r) / monthly + 1) / Math.log(1 + r));
}

/** Final value of a lump-sum deposit after `months` months. */
export function calcDepositMaturityValue(
  principal: number,
  annualRate: number,
  months: number
): number {
  return principal * Math.pow(1 + annualRate / 100, months / 12);
}

/** Emergency fund target amount from financial profile. */
export function calcEmergencyTarget(
  profile: Pick<FinancialProfile, 'totalMonthlyExpenses'>,
  targetMonths: number
): number {
  return profile.totalMonthlyExpenses * targetMonths;
}

/** Months between two dates (minimum 1). */
export function monthsBetween(start: Date, end: Date): number {
  return Math.max(
    1,
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  );
}

/** Human-readable goal horizon label. */
export function horizonLabel(months: number): string {
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''}`;
  const years = Math.round(months / 12);
  return `${years} year${years !== 1 ? 's' : ''}`;
}

/** Goal target amount (works across all goal types). */
export function getGoalTargetAmount(goal: Goal, profile?: Partial<FinancialProfile>): number {
  switch (goal.type) {
    case 'emergency_fund':
      return goal.targetAmount;
    case 'short_term':
    case 'medium_term':
      return goal.targetAmount;
    case 'long_term':
      // For long-term, we estimate based on monthly contribution × horizon
      return goal.monthlyContributionIntent * (goal.targetYears ?? 20) * 12;
  }
}

/** Goal horizon in months. */
export function getGoalHorizonMonths(goal: Goal): number {
  switch (goal.type) {
    case 'emergency_fund':
      return 12; // typical build-up time
    case 'short_term':
    case 'medium_term':
      return monthsBetween(new Date(), goal.targetDate);
    case 'long_term':
      return (goal.targetYears ?? 20) * 12;
  }
}
