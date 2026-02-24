import { create } from 'zustand';
import {
  FinancialProfile,
  Goal,
  ProductConfig,
  ProductType,
  RecurringSetup,
} from '../../../types/onboarding';

type OnboardingPath = 'autonomous' | 'exploratory' | null;

interface OnboardingState {
  // ─── Data ─────────────────────────────────────────────────────────────────
  path: OnboardingPath;
  financialProfile: Partial<FinancialProfile>;
  goal: Goal | null;
  products: ProductConfig[];
  recurringSetup: RecurringSetup | null;

  // ─── Actions ──────────────────────────────────────────────────────────────
  setPath: (path: OnboardingPath) => void;
  setFinancialProfile: (profile: Partial<FinancialProfile>) => void;
  setGoal: (goal: Goal) => void;
  addOrUpdateProduct: (product: ProductConfig) => void;
  removeProduct: (type: ProductType) => void;
  setRecurringSetup: (setup: RecurringSetup | null) => void;
  reset: () => void;
}

const initialState = {
  path: null as OnboardingPath,
  financialProfile: {} as Partial<FinancialProfile>,
  goal: null as Goal | null,
  products: [] as ProductConfig[],
  recurringSetup: null as RecurringSetup | null,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...initialState,

  setPath: (path) => set({ path }),

  setFinancialProfile: (profile) =>
    set((state) => {
      const merged = { ...state.financialProfile, ...profile };
      const savingCapacity =
        (merged.netMonthlyIncome ?? 0) - (merged.totalMonthlyExpenses ?? 0);
      return { financialProfile: { ...merged, savingCapacity } };
    }),

  setGoal: (goal) => set({ goal }),

  addOrUpdateProduct: (product) =>
    set((state) => {
      const rest = state.products.filter((p) => p.type !== product.type);
      return { products: [...rest, product] };
    }),

  removeProduct: (type) =>
    set((state) => ({
      products: state.products.filter((p) => p.type !== type),
    })),

  setRecurringSetup: (setup) => set({ recurringSetup: setup }),

  reset: () => set(initialState),
}));

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectSavingCapacity = (s: OnboardingState) =>
  s.financialProfile.savingCapacity ?? 0;

/** Sum of all monthly recurring product contributions. */
export const selectMonthlyAllocated = (s: OnboardingState) =>
  s.products.reduce((sum, p) => {
    if (p.type === 'savings_account') return sum + p.monthlyContribution;
    if (p.type === 'mutual_fund') return sum + (p.monthlyContribution ?? 0);
    return sum; // deposits: lump-sum, not counted in monthly
  }, 0);

export const selectRemainingCapacity = (s: OnboardingState) =>
  selectSavingCapacity(s) - selectMonthlyAllocated(s);

export const selectIsProfileComplete = (s: OnboardingState) =>
  (s.financialProfile.netMonthlyIncome ?? 0) > 0 &&
  (s.financialProfile.totalMonthlyExpenses ?? 0) > 0;

export const selectHasProduct = (type: ProductType) => (s: OnboardingState) =>
  s.products.some((p) => p.type === type);

export const selectProduct = <T extends ProductConfig>(type: ProductType) =>
  (s: OnboardingState) =>
    s.products.find((p) => p.type === type) as T | undefined;
