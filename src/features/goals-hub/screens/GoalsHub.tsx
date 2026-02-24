import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingStackParamList } from '../../../navigation/OnboardingNavigator';
import Button from '../../../shared/components/Button';
import ScreenLayout from '../../../shared/components/ScreenLayout';
import { colors } from '../../../theme/colors';
import { radius, shadows, spacing } from '../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../theme/typography';
import { GoalType, ProductType } from '../../../types/onboarding';
import { useOnboardingStore } from '../../onboarding/store/onboardingStore';
import { MOCK_FUNDS } from '../../onboarding/utils/mockData';
import {
  formatCurrency,
  simulateDeposit,
  simulateMutualFund,
  simulateSavingsAccount,
} from '../../onboarding/utils/simulatorEngine';
import {
  getGoalHorizonMonths,
  getGoalTargetAmount,
  horizonLabel,
} from '../../onboarding/utils/goalCalculations';

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalsHub'>;

const GOAL_META: Record<GoalType, { emoji: string; label: string }> = {
  emergency_fund: { emoji: '🛡️', label: 'Emergency Fund' },
  short_term: { emoji: '✈️', label: 'Short-term Goal' },
  medium_term: { emoji: '🏠', label: 'Medium-term Goal' },
  long_term: { emoji: '📈', label: 'Long-term Wealth' },
};

const PRODUCT_META: Record<ProductType, { emoji: string; label: string; color: string }> = {
  savings_account: { emoji: '💰', label: 'Savings Account', color: colors.savings },
  deposit: { emoji: '🔒', label: 'Term Deposit', color: colors.deposit },
  mutual_fund: { emoji: '📊', label: 'Mutual Fund', color: colors.fund },
};

export default function GoalsHub() {
  const navigation = useNavigation<Nav>();
  const { goal, products, financialProfile } = useOnboardingStore();

  const horizonMonths = goal ? getGoalHorizonMonths(goal) : 12;
  const targetAmount = goal ? getGoalTargetAmount(goal) : 0;

  // Compute current portfolio value for each product
  const productValues = products.map((p) => {
    let currentValue = 0;
    // Simulate 1 month of contributions as "starting value"
    if (p.type === 'savings_account') {
      currentValue = simulateSavingsAccount(p.monthlyContribution, 1).projectedValue;
    } else if (p.type === 'deposit') {
      currentValue = p.initialAmount;
    } else if (p.type === 'mutual_fund') {
      currentValue = p.monthlyContribution ?? 0;
    }
    return { product: p, currentValue };
  });

  const totalCurrentValue = productValues.reduce((s, p) => s + p.currentValue, 0);
  const progressPct = targetAmount > 0 ? Math.min((totalCurrentValue / targetAmount) * 100, 100) : 0;

  return (
    <ScreenLayout scrollable>
      {/* Header */}
      <View style={styles.header}>
        <Text style={textStyles.screenTitle}>My Goals</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('OnboardingEntry')}
        >
          <Text style={styles.addButtonText}>+ Add goal</Text>
        </TouchableOpacity>
      </View>

      {goal ? (
        <>
          {/* Active goal card */}
          <TouchableOpacity
            style={[styles.goalCard, shadows.elevated]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('GoalDetail', { goalId: 'main' })}
          >
            <View style={styles.goalHeader}>
              <Text style={styles.goalEmoji}>{GOAL_META[goal.type].emoji}</Text>
              <View style={styles.goalHeaderText}>
                <Text style={styles.goalType}>{GOAL_META[goal.type].label}</Text>
                {'name' in goal && (
                  <Text style={styles.goalName}>{(goal as any).name}</Text>
                )}
              </View>
              <Text style={styles.goalArrow}>→</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>
                  {formatCurrency(totalCurrentValue)} saved
                </Text>
                {targetAmount > 0 && (
                  <Text style={styles.progressTarget}>
                    of {formatCurrency(targetAmount)}
                  </Text>
                )}
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
              </View>
              <Text style={styles.horizonText}>
                Horizon: {horizonLabel(horizonMonths)}
              </Text>
            </View>

            {/* Products summary */}
            <View style={styles.productsList}>
              {products.map((p) => {
                const meta = PRODUCT_META[p.type];
                return (
                  <View key={p.type} style={[styles.productChip, { backgroundColor: meta.color + '15' }]}>
                    <Text style={styles.productChipEmoji}>{meta.emoji}</Text>
                    <Text style={[styles.productChipText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                );
              })}
            </View>
          </TouchableOpacity>

          {/* Monthly summary */}
          <View style={styles.monthlySummary}>
            <SummaryItem
              label="Monthly saving capacity"
              value={formatCurrency(financialProfile.savingCapacity ?? 0)}
              color={colors.text}
            />
            <View style={styles.divider} />
            <SummaryItem
              label="Monthly contributions"
              value={formatCurrency(
                products.reduce((s, p) => {
                  if (p.type === 'savings_account') return s + p.monthlyContribution;
                  if (p.type === 'mutual_fund') return s + (p.monthlyContribution ?? 0);
                  return s;
                }, 0)
              )}
              color={colors.primary}
            />
          </View>

          {/* Product detail cards */}
          <Text style={styles.sectionTitle}>Active products</Text>
          {products.map((p) => {
            const meta = PRODUCT_META[p.type];
            const horizonSim = horizonMonths;

            let projected = 0;
            if (p.type === 'savings_account') {
              projected = simulateSavingsAccount(p.monthlyContribution, horizonSim).projectedValue;
            } else if (p.type === 'deposit') {
              projected = simulateDeposit(p.initialAmount, p.termMonths).projectedValue;
            } else if (p.type === 'mutual_fund') {
              projected = simulateMutualFund(p.monthlyContribution ?? 0, horizonSim, p.riskProfile).projectedValue;
            }

            return (
              <View key={p.type} style={[styles.productCard, { borderTopColor: meta.color }]}>
                <View style={styles.productCardHeader}>
                  <Text style={styles.productCardEmoji}>{meta.emoji}</Text>
                  <Text style={[styles.productCardName, { color: meta.color }]}>{meta.label}</Text>
                </View>
                {p.type === 'savings_account' && (
                  <Text style={styles.productCardDetail}>
                    {formatCurrency(p.monthlyContribution)}/month → {formatCurrency(projected)} in {horizonLabel(horizonSim)}
                  </Text>
                )}
                {p.type === 'deposit' && (
                  <Text style={styles.productCardDetail}>
                    {formatCurrency(p.initialAmount)} locked for {p.termMonths} months → {formatCurrency(projected)} at maturity
                  </Text>
                )}
                {p.type === 'mutual_fund' && (
                  <Text style={styles.productCardDetail}>
                    {formatCurrency(p.monthlyContribution ?? 0)}/month ({MOCK_FUNDS[p.riskProfile].name}) → est. {formatCurrency(projected)}
                  </Text>
                )}
              </View>
            );
          })}
        </>
      ) : (
        /* Empty state */
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>💡</Text>
          <Text style={styles.emptyTitle}>No goals yet</Text>
          <Text style={styles.emptySubtitle}>
            Set up your first savings or investment goal to start growing your wealth.
          </Text>
          <Button
            label="Create my first goal"
            onPress={() => navigation.navigate('OnboardingEntry')}
          />
        </View>
      )}
    </ScreenLayout>
  );
}

function SummaryItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={summaryStyles.item}>
      <Text style={summaryStyles.label}>{label}</Text>
      <Text style={[summaryStyles.value, { color }]}>{value}</Text>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  item: {},
  label: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: 2 },
  value: { fontSize: fontSizes.base, fontWeight: fontWeights.bold },
});

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.xl, marginTop: spacing.xl,
  },
  addButton: {
    backgroundColor: colors.primaryLight, borderRadius: radius.full,
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
  },
  addButtonText: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: fontWeights.semibold },
  goalCard: {
    backgroundColor: colors.backgroundCard, borderRadius: radius.xl,
    padding: spacing.xl, marginBottom: spacing.base,
  },
  goalHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.base },
  goalEmoji: { fontSize: 28 },
  goalHeaderText: { flex: 1 },
  goalType: { fontSize: fontSizes.xs, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  goalName: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: colors.text },
  goalArrow: { fontSize: fontSizes.lg, color: colors.textDisabled },
  progressSection: { marginBottom: spacing.base },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  progressLabel: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text },
  progressTarget: { fontSize: fontSizes.sm, color: colors.textSecondary },
  progressTrack: { height: 8, backgroundColor: colors.border, borderRadius: radius.full, overflow: 'hidden', marginBottom: spacing.xs },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
  horizonText: { fontSize: fontSizes.xs, color: colors.textSecondary },
  productsList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  productChip: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  productChipEmoji: { fontSize: 12 },
  productChipText: { fontSize: fontSizes.xs, fontWeight: fontWeights.semibold },
  monthlySummary: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, flexDirection: 'row', gap: spacing.base,
    marginBottom: spacing.xl,
  },
  divider: { width: 1, backgroundColor: colors.border },
  sectionTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm,
  },
  productCard: {
    backgroundColor: colors.backgroundCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, borderTopWidth: 3,
    padding: spacing.base, marginBottom: spacing.sm,
  },
  productCardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  productCardEmoji: { fontSize: 18 },
  productCardName: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold },
  productCardDetail: { fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: fontSizes.sm * 1.4 },
  emptyState: { alignItems: 'center', paddingVertical: spacing.huge, gap: spacing.base },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text },
  emptySubtitle: { fontSize: fontSizes.base, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSizes.base * 1.5 },
});
