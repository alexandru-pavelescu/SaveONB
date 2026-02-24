import { FundInfo, LinkedAccount, RiskProfile } from '../../../types/onboarding';

export const MOCK_LINKED_ACCOUNTS: LinkedAccount[] = [
  { id: 'acc-1', bankName: 'ING Direct', lastFour: '4821', balance: 3420.5 },
  { id: 'acc-2', bankName: 'BNP Paribas', lastFour: '9037', balance: 12800.0 },
];

export const MOCK_FUNDS: Record<RiskProfile, FundInfo> = {
  conservative: {
    id: 'fund-conservative',
    name: 'Stable Growth Fund',
    riskProfile: 'conservative',
    riskLabel: 'Low risk',
    pastPerformance: 5,
    pastPerformanceWorst: 2,
    pastPerformanceYears: 5,
    category: 'Money Market & Bonds',
    description:
      'A diversified blend of government bonds and money market instruments. Designed for capital preservation with steady returns.',
  },
  moderate: {
    id: 'fund-moderate',
    name: 'Balanced Opportunities Fund',
    riskProfile: 'moderate',
    riskLabel: 'Medium risk',
    pastPerformance: 8,
    pastPerformanceWorst: 3,
    pastPerformanceYears: 5,
    category: 'Balanced (Bonds + Equities)',
    description:
      'A 60/40 mix of equities and bonds aiming for consistent growth while managing downside risk.',
  },
  dynamic: {
    id: 'fund-dynamic',
    name: 'Dynamic Equity Fund',
    riskProfile: 'dynamic',
    riskLabel: 'Medium-high risk',
    pastPerformance: 12,
    pastPerformanceWorst: -2,
    pastPerformanceYears: 5,
    category: 'Equities',
    description:
      'Invested primarily in European and global equities for higher growth potential. Suitable for investors with a 5+ year horizon.',
  },
  aggressive: {
    id: 'fund-aggressive',
    name: 'High Growth Fund',
    riskProfile: 'aggressive',
    riskLabel: 'High risk',
    pastPerformance: 18,
    pastPerformanceWorst: -8,
    pastPerformanceYears: 5,
    category: 'Global Equities & Alternatives',
    description:
      'Maximum growth exposure through global equities and alternative assets. High volatility — only suitable for long-term investors comfortable with short-term losses.',
  },
};
