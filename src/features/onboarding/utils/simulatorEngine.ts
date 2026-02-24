import { RiskProfile } from '../../../types/onboarding';

// ─── Product Rate Constants (swap with API values in production) ───────────────

export const RATES = {
  savings_account: 3.5, // annual %
  deposit: {
    3: 3.8,
    6: 4.2,
    12: 4.6,
    18: 4.8,
    24: 5.0,
  } as Record<number, number>,
  mutual_fund: {
    conservative: { best: 5, mid: 3.5, worst: 2, label: 'up to 5%' },
    moderate: { best: 8, mid: 5.5, worst: 3, label: 'up to 8%' },
    dynamic: { best: 12, mid: 7, worst: -2, label: 'up to 12%' },
    aggressive: { best: 18, mid: 10, worst: -8, label: 'up to 18%' },
  } as Record<RiskProfile, { best: number; mid: number; worst: number; label: string }>,
};

export interface SimulationPoint {
  month: number;
  value: number;
}

export interface SimulationResult {
  productType: 'savings_account' | 'deposit' | 'mutual_fund';
  label: string;
  rateLabel: string;
  projectedValue: number;
  projectedValueBest?: number;
  projectedValueWorst?: number;
  totalContributed: number;
  gains: number;
  points: SimulationPoint[]; // monthly data points for chart
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function futureValue(monthly: number, months: number, annualRate: number): number {
  const r = annualRate / 12 / 100;
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r);
}

function buildPoints(monthly: number, months: number, annualRate: number): SimulationPoint[] {
  return Array.from({ length: months + 1 }, (_, m) => ({
    month: m,
    value: m === 0 ? 0 : futureValue(monthly, m, annualRate),
  }));
}

// ─── Simulators ───────────────────────────────────────────────────────────────

export function simulateSavingsAccount(
  monthly: number,
  months: number
): SimulationResult {
  const rate = RATES.savings_account;
  const projected = futureValue(monthly, months, rate);
  const contributed = monthly * months;
  return {
    productType: 'savings_account',
    label: 'Savings Account',
    rateLabel: `${rate}% p.a.`,
    projectedValue: projected,
    totalContributed: contributed,
    gains: projected - contributed,
    points: buildPoints(monthly, months, rate),
  };
}

export function simulateDeposit(
  principal: number,
  termMonths: number
): SimulationResult {
  const rate = RATES.deposit[termMonths] ?? 4.6;
  const projected = principal * Math.pow(1 + rate / 100, termMonths / 12);
  return {
    productType: 'deposit',
    label: `${termMonths}-Month Deposit`,
    rateLabel: `${rate}% p.a. fixed`,
    projectedValue: projected,
    totalContributed: principal,
    gains: projected - principal,
    // Deposits accrue all at once at maturity — linear approximation for chart
    points: Array.from({ length: termMonths + 1 }, (_, m) => ({
      month: m,
      value: principal * Math.pow(1 + rate / 100, m / 12),
    })),
  };
}

export function simulateMutualFund(
  monthly: number,
  months: number,
  riskProfile: RiskProfile
): SimulationResult {
  const { best, mid, worst, label } = RATES.mutual_fund[riskProfile];
  const contributed = monthly * months;
  return {
    productType: 'mutual_fund',
    label: 'Mutual Fund',
    rateLabel: `Past performance: ${label} p.a.`,
    projectedValue: Math.max(0, futureValue(monthly, months, mid)),
    projectedValueBest: futureValue(monthly, months, best),
    projectedValueWorst: Math.max(0, futureValue(monthly, months, worst)),
    totalContributed: contributed,
    gains: Math.max(0, futureValue(monthly, months, mid)) - contributed,
    points: buildPoints(monthly, months, mid),
  };
}

/** Format currency for display (EUR). */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}
