import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../navigation/OnboardingNavigator';
import Button from '../../../shared/components/Button';
import ScreenLayout from '../../../shared/components/ScreenLayout';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../theme/typography';
import GoalProjectionChart from '../../onboarding/components/GoalProjectionChart';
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

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalDetail'>;

export default function GoalDetail() {
  const navigation = useNavigation<Nav>();
  const { goal, products, recurringSetup, financialProfile } = useOnboardingStore();

  if (!goal) {
    return (
      <ScreenLayout onBack={() => navigation.goBack()}>
        <Text style={textStyles.screenTitle}>Goal not found</Text>
        <Button label="Go back" onPress={() => navigation.goBack()} />
      </ScreenLayout>
    );
  }

  const horizonMonths = getGoalHorizonMonths(goal);
  const targetAmount = getGoalTargetAmount(goal);

  // Combined projection
  const combinedPoints = Array.from({ length: horizonMonths + 1 }, (_, m) => {
    let total = 0;
    products.forEach((p) => {
      if (p.type === 'savings_account') {
        const pt = simulateSavingsAccount(p.monthlyContribution, m).projectedValue;
        total += pt;
      } else if (p.type === 'deposit' && m <= p.termMonths) {
        total += simulateDeposit(p.initialAmount, Math.min(m, p.termMonths)).projectedValue;
      } else if (p.type === 'mutual_fund') {
        total += simulateMutualFund(p.monthlyContribution ?? 0, m, p.riskProfile).projectedValue;
      }
    });
    return { month: m, value: total };
  });

  const currentTotal = combinedPoints[1]?.value ?? 0;
  const projectedTotal = combinedPoints[combinedPoints.length - 1]?.value ?? 0;
  const progressPct = targetAmount > 0 ? Math.min((currentTotal / targetAmount) * 100, 100) : 0;

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Edit plan"
          variant="secondary"
          onPress={() => navigation.navigate('PlanSummary')}
        />
      }
    >
      {/* Goal header */}
      <View style={styles.goalHeader}>
        {'name' in goal ? (
          <Text style={textStyles.screenTitle}>{(goal as any).name}</Text>
        ) : (
          <Text style={textStyles.screenTitle}>Emergency Fund</Text>
        )}
        <Text style={styles.goalType}>
          {goal.type === 'emergency_fund' ? '🛡️ Emergency fund' :
           goal.type === 'short_term' ? '✈️ Short-term' :
           goal.type === 'medium_term' ? '🏠 Medium-term' : '📈 Long-term'}
        </Text>
      </View>

      {/* Progress */}
      {targetAmount > 0 && (
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressValue}>{formatCurrency(currentTotal)}</Text>
            <Text style={styles.progressTarget}>of {formatCurrency(targetAmount)}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
          <Text style={styles.progressHorizon}>{horizonLabel(horizonMonths)} remaining</Text>
        </View>
      )}

      {/* Projection chart */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Projected portfolio</Text>
        <GoalProjectionChart
          points={combinedPoints}
          color={colors.primary}
          width={340}
          height={140}
          targetAmount={targetAmount > 0 ? targetAmount : undefined}
        />
        <View style={styles.projRow}>
          <View>
            <Text style={styles.projLabel}>Est. value in {horizonLabel(horizonMonths)}</Text>
            <Text style={[styles.projValue, { color: colors.primary }]}>
              {formatCurrency(projectedTotal)}
            </Text>
          </View>
          {targetAmount > 0 && (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.projLabel}>Target</Text>
              <Text style={styles.projValue}>{formatCurrency(targetAmount)}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Products */}
      <Text style={styles.sectionTitle}>Products</Text>
      {products.map((p) => (
        <View key={p.type} style={styles.productCard}>
          <View style={styles.productHeader}>
            <Text style={styles.productEmoji}>
              {p.type === 'savings_account' ? '💰' : p.type === 'deposit' ? '🔒' : '📊'}
            </Text>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {p.type === 'savings_account' ? 'Savings Account' :
                 p.type === 'deposit' ? `${p.termMonths}-Month Deposit` :
                 MOCK_FUNDS[p.riskProfile].name}
              </Text>
              {p.type === 'savings_account' && (
                <Text style={styles.productDetail}>{formatCurrency(p.monthlyContribution)}/month</Text>
              )}
              {p.type === 'deposit' && (
                <Text style={styles.productDetail}>
                  {formatCurrency(p.initialAmount)} deposited · matures in {p.termMonths}m
                </Text>
              )}
              {p.type === 'mutual_fund' && p.monthlyContribution && (
                <Text style={styles.productDetail}>{formatCurrency(p.monthlyContribution)}/month</Text>
              )}
            </View>
          </View>
        </View>
      ))}

      {/* Recurring */}
      {recurringSetup && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: spacing.base }]}>Standing order</Text>
          <View style={styles.recurringCard}>
            <Text style={styles.recurringText}>
              {formatCurrency(recurringSetup.amount)} transferred automatically on the{' '}
              {recurringSetup.dayOfMonth}th of each month.
            </Text>
          </View>
        </>
      )}

      {/* Danger zone */}
      <View style={styles.dangerZone}>
        <TouchableOpacity style={styles.dangerButton}>
          <Text style={styles.dangerText}>Pause this plan</Text>
        </TouchableOpacity>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  goalHeader: { marginBottom: spacing.base },
  goalType: { fontSize: fontSizes.sm, color: colors.textSecondary, marginTop: spacing.xs },
  progressCard: {
    backgroundColor: colors.primaryLight, borderRadius: radius.lg,
    padding: spacing.base, marginBottom: spacing.base,
  },
  progressHeader: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginBottom: spacing.sm },
  progressValue: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text },
  progressTarget: { fontSize: fontSizes.sm, color: colors.textSecondary },
  progressTrack: { height: 8, backgroundColor: colors.border, borderRadius: radius.full, overflow: 'hidden', marginBottom: spacing.xs },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
  progressHorizon: { fontSize: fontSizes.xs, color: colors.textSecondary },
  chartCard: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, marginBottom: spacing.base,
  },
  chartTitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.sm },
  projRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  projLabel: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: 2 },
  projValue: { fontSize: fontSizes.base, fontWeight: fontWeights.bold, color: colors.text },
  sectionTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm,
  },
  productCard: {
    backgroundColor: colors.backgroundCard, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, padding: spacing.base, marginBottom: spacing.sm,
  },
  productHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  productEmoji: { fontSize: 20 },
  productInfo: { flex: 1 },
  productName: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text },
  productDetail: { fontSize: fontSizes.sm, color: colors.textSecondary, marginTop: 2 },
  recurringCard: {
    backgroundColor: colors.successLight, borderRadius: radius.md, padding: spacing.base,
  },
  recurringText: { fontSize: fontSizes.sm, color: colors.success, lineHeight: fontSizes.sm * 1.5 },
  dangerZone: { marginTop: spacing.xxl, alignItems: 'center' },
  dangerButton: { paddingVertical: spacing.sm },
  dangerText: { fontSize: fontSizes.sm, color: colors.danger, fontWeight: fontWeights.medium },
});
