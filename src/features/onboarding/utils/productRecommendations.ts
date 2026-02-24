import { GoalType, ProductType } from '../../../types/onboarding';

export type RecommendationBadge =
  | 'best_for_goal'
  | 'highest_yield'
  | 'most_flexible'
  | 'guaranteed_rate'
  | 'lowest_risk';

export interface ProductRecommendation {
  productType: ProductType;
  isRecommended: boolean;
  badges: RecommendationBadge[];
  tagline: string;
  description: string;
}

const GOAL_PRODUCT_MAP: Record<
  GoalType,
  { recommended: ProductType[]; eligible: ProductType[] }
> = {
  emergency_fund: {
    recommended: ['savings_account'],
    eligible: ['savings_account'],
  },
  short_term: {
    recommended: ['deposit'],
    eligible: ['savings_account', 'deposit'],
  },
  medium_term: {
    recommended: ['deposit', 'mutual_fund'],
    eligible: ['savings_account', 'deposit', 'mutual_fund'],
  },
  long_term: {
    recommended: ['mutual_fund'],
    eligible: ['savings_account', 'mutual_fund'],
  },
};

const PRODUCT_METADATA: Record<
  ProductType,
  { badges: RecommendationBadge[]; tagline: string; description: string }
> = {
  savings_account: {
    badges: ['most_flexible', 'lowest_risk'],
    tagline: 'Flexible savings, anytime access',
    description:
      'Earn interest while keeping full access to your funds. No lock-in period.',
  },
  deposit: {
    badges: ['guaranteed_rate'],
    tagline: 'Lock in a guaranteed return',
    description:
      'Fixed rate for a set term. Best when you know your timeline and want certainty.',
  },
  mutual_fund: {
    badges: ['highest_yield'],
    tagline: 'Invest for long-term growth',
    description:
      'Grow your money through a diversified fund. Past performance shown — future not guaranteed.',
  },
};

export function getProductRecommendations(goalType: GoalType): ProductRecommendation[] {
  const { recommended, eligible } = GOAL_PRODUCT_MAP[goalType];

  return (eligible as ProductType[]).map((productType) => {
    const meta = PRODUCT_METADATA[productType];
    const isRecommended = recommended.includes(productType);
    return {
      productType,
      isRecommended,
      badges: isRecommended ? ['best_for_goal', ...meta.badges] : meta.badges,
      tagline: meta.tagline,
      description: meta.description,
    };
  });
}

export const BADGE_LABELS: Record<RecommendationBadge, string> = {
  best_for_goal: 'Best for your goal',
  highest_yield: 'Highest potential yield',
  most_flexible: 'Most flexible',
  guaranteed_rate: 'Guaranteed rate',
  lowest_risk: 'Lowest risk',
};
