// ─── Goal Types ──────────────────────────────────────────────────────────────

export type GoalType = 'emergency_fund' | 'short_term' | 'medium_term' | 'long_term';
export type ProductType = 'savings_account' | 'deposit' | 'mutual_fund';
export type RiskProfile = 'conservative' | 'moderate' | 'dynamic' | 'aggressive';
export type ExpenseCategoryType =
  | 'housing'
  | 'transport'
  | 'food'
  | 'subscriptions'
  | 'healthcare'
  | 'education'
  | 'leisure'
  | 'other';

// ─── Financial Profile ────────────────────────────────────────────────────────

export interface IncomeSource {
  id: string;
  label: string;
  amount: number;
}

export interface ExpenseCategory {
  category: ExpenseCategoryType;
  label: string;
  amount: number;
}

export interface FinancialProfile {
  netMonthlyIncome: number;
  totalMonthlyExpenses: number;
  savingCapacity: number; // derived: income - expenses
  // Optional detailed breakdown
  incomeSources?: IncomeSource[];
  expenseCategories?: ExpenseCategory[];
}

// ─── Goals (discriminated union) ──────────────────────────────────────────────

interface BaseGoal {
  type: GoalType;
}

export interface EmergencyFundGoal extends BaseGoal {
  type: 'emergency_fund';
  targetMonths: 3 | 6 | 9 | 12;
  targetAmount: number; // derived from financial profile × targetMonths
}

export interface ShortTermGoal extends BaseGoal {
  type: 'short_term';
  name: string;
  targetAmount: number;
  targetDate: Date;
  monthlyContributionNeeded: number; // derived
}

export interface MediumTermGoal extends BaseGoal {
  type: 'medium_term';
  name: string;
  targetAmount: number;
  targetDate: Date;
  monthlyContributionNeeded: number; // derived
}

export interface LongTermGoal extends BaseGoal {
  type: 'long_term';
  targetAge?: number;
  targetYears?: number;
  monthlyContributionIntent: number;
  targetMonthlyRetirementIncome?: number;
}

export type Goal = EmergencyFundGoal | ShortTermGoal | MediumTermGoal | LongTermGoal;

// ─── Products ─────────────────────────────────────────────────────────────────

export interface SavingsAccountConfig {
  type: 'savings_account';
  monthlyContribution: number;
  accountName: string;
  sourceAccountId: string;
}

export interface DepositConfig {
  type: 'deposit';
  termMonths: 3 | 6 | 12 | 18 | 24;
  initialAmount: number;
  autoRenew: boolean;
  sourceAccountId: string;
}

export interface MutualFundConfig {
  type: 'mutual_fund';
  riskProfile: RiskProfile;
  fundId: string;
  initialAmount?: number;
  monthlyContribution?: number;
  sourceAccountId: string;
}

export type ProductConfig = SavingsAccountConfig | DepositConfig | MutualFundConfig;

// ─── Recurring ────────────────────────────────────────────────────────────────

export interface RecurringSetup {
  amount: number;
  dayOfMonth: number;
  sourceAccountId: string;
}

// ─── Full Plan ────────────────────────────────────────────────────────────────

export interface OnboardingPlan {
  financialProfile: FinancialProfile;
  goal: Goal;
  products: ProductConfig[];
  recurringSetup?: RecurringSetup;
}

// ─── Mock Data Types ──────────────────────────────────────────────────────────

export interface FundInfo {
  id: string;
  name: string;
  riskProfile: RiskProfile;
  riskLabel: string;
  pastPerformance: number; // best case annual %
  pastPerformanceWorst: number; // worst case annual %
  pastPerformanceYears: number;
  category: string;
  description: string;
}

export interface LinkedAccount {
  id: string;
  bankName: string;
  lastFour: string;
  balance: number;
}
