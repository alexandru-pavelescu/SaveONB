import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, shadows, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { ProductConfig, ProductType } from '../../../../types/onboarding';
import GoalProjectionChart from '../../components/GoalProjectionChart';
import { useOnboardingStore, selectMonthlyAllocated, selectSavingCapacity } from '../../store/onboardingStore';
import { MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';
import {
  formatCurrency,
  RATES,
  simulateDeposit,
  simulateMutualFund,
  simulateSavingsAccount,
} from '../../utils/simulatorEngine';
import { getGoalHorizonMonths, horizonLabel, getGoalTargetAmount } from '../../utils/goalCalculations';

type Nav = StackNavigationProp<OnboardingStackParamList, 'PlanSummary'>;

const PRODUCT_LABELS: Record<ProductType, string> = {
  savings_account: '💰 Savings Account',
  deposit: '🔒 Term Deposit',
  mutual_fund: '📊 Mutual Fund',
};

const PRODUCT_COLORS: Record<ProductType, string> = {
  savings_account: colors.savings,
  deposit: colors.deposit,
  mutual_fund: colors.fund,
};

export default function PlanSummary() {
  const navigation = useNavigation<Nav>();
  const { goal, products, recurringSetup, financialProfile } = useOnboardingStore();
  const monthlyAllocated = useOnboardingStore(selectMonthlyAllocated);
  const savingCapacity = useOnboardingStore(selectSavingCapacity);

  const horizonMonths = goal ? getGoalHorizonMonths(goal) : 12;
  const targetAmount = goal ? getGoalTargetAmount(goal) : 0;

  // Build projections for each product
  const projections = products.map((p) => {
    if (p.type === 'savings_account') {
      const sim = simulateSavingsAccount(p.monthlyContribution, horizonMonths);
      return { product: p, sim, color: colors.savings };
    }
    if (p.type === 'deposit') {
      const sim = simulateDeposit(p.initialAmount, p.termMonths);
      return { product: p, sim, color: colors.deposit };
    }
    if (p.type === 'mutual_fund') {
      const sim = simulateMutualFund(p.monthlyContribution ?? 0, horizonMonths, p.riskProfile);
      return { product: p, sim, color: colors.fund };
    }
    return null;
  }).filter(Boolean) as { product: ProductConfig; sim: any; color: string }[];

  const totalProjected = projections.reduce((s, p) => s + p.sim.projectedValue, 0);
  const totalContributed = projections.reduce((s, p) => s + p.sim.totalContributed, 0);

  // Combined chart points (sum of savings account + fund monthly growth)
  const monthlyProjections = projections
    .filter((p) => p.product.type !== 'deposit')
    .flatMap((p) => p.sim.points);

  const combinedPoints = Array.from({ length: horizonMonths + 1 }, (_, m) => ({
    month: m,
    value: projections.reduce((sum, p) => {
      const pt = p.sim.points.find((pt: any) => pt.month === m);
      return sum + (pt?.value ?? 0);
    }, 0),
  }));

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Activate my plan" onPress={() => navigation.navigate('PlanConfirm')} />}
    >
      <Text style={textStyles.screenTitle}>Your plan{'\n'}summary</Text>
      <Text style={styles.subtitle}>Review everything before we open your accounts.</Text>

      {/* Goal */}
      {goal && (
        <Section
          title="Goal"
          onEdit={() => navigation.navigate('GoalTypeSelect')}
        >
          <Row label="Goal type" value={GOAL_TYPE_LABELS[goal.type]} />
          {'name' in goal && <Row label="Goal name" value={(goal as any).name} />}
          <Row label="Horizon" value={horizonLabel(horizonMonths)} />
          {targetAmount > 0 && <Row label="Target amount" value={formatCurrency(targetAmount)} bold />}
        </Section>
      )}

      {/* Financial profile */}
      {financialProfile.netMonthlyIncome && (
        <Section
          title="Financial profile"
          onEdit={() => navigation.navigate('FinancialProfileSimple', {})}
        >
          <Row label="Monthly income" value={formatCurrency(financialProfile.netMonthlyIncome ?? 0)} />
          <Row label="Monthly expenses" value={formatCurrency(financialProfile.totalMonthlyExpenses ?? 0)} />
          <Row label="Saving capacity" value={formatCurrency(savingCapacity)} bold />
        </Section>
      )}

      {/* Products */}
      <Section title="Products" onEdit={() => navigation.navigate('ProductSelection')}>
        {projections.map(({ product, sim, color }) => (
          <View key={product.type} style={[styles.productRow, { borderLeftColor: color }]}>
            <Text style={[styles.productName, { color }]}>{PRODUCT_LABELS[product.type]}</Text>
            {product.type === 'savings_account' && (
              <>
                <Row label="Monthly" value={formatCurrency(product.monthlyContribution)} />
                <Row label="At {horizonMonths}m" value={formatCurrency(sim.projectedValue)} />
                <Row label="Rate" value={`${RATES.savings_account}% p.a.`} />
              </>
            )}
            {product.type === 'deposit' && (
              <>
                <Row label="Initial" value={formatCurrency(product.initialAmount)} />
                <Row label="Term" value={`${product.termMonths} months`} />
                <Row label="At maturity" value={formatCurrency(sim.projectedValue)} bold />
                <Row label="Rate" value={`${RATES.deposit[product.termMonths]}% p.a. fixed`} />
              </>
            )}
            {product.type === 'mutual_fund' && (
              <>
                {product.monthlyContribution && <Row label="Monthly" value={formatCurrency(product.monthlyContribution)} />}
                {product.initialAmount && <Row label="Initial" value={formatCurrency(product.initialAmount)} />}
                <Row label="Fund" value={product.fundId.replace('fund-', '')} />
                <Row label="Est. value" value={formatCurrency(sim.projectedValue)} bold />
              </>
            )}
          </View>
        ))}
      </Section>

      {/* Recurring */}
      {recurringSetup && (
        <Section title="Standing order" onEdit={() => navigation.navigate('RecurringSetup')}>
          <Row label="Monthly amount" value={formatCurrency(recurringSetup.amount)} />
          <Row label="Transfer day" value={`${recurringSetup.dayOfMonth}th of each month`} />
          <Row
            label="From"
            value={
              MOCK_LINKED_ACCOUNTS.find((a) => a.id === recurringSetup.sourceAccountId)?.bankName ?? 'Linked account'
            }
          />
        </Section>
      )}

      {/* Projection chart */}
      {combinedPoints.length > 1 && (
        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>Projected portfolio over {horizonLabel(horizonMonths)}</Text>
          <GoalProjectionChart
            points={combinedPoints}
            color={colors.primary}
            width={340}
            height={140}
            targetAmount={targetAmount > 0 ? targetAmount : undefined}
          />
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>You contribute</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalContributed)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.totalLabel}>Estimated value</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                {formatCurrency(totalProjected)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Monthly commitment */}
      {monthlyAllocated > 0 && (
        <View style={styles.commitCard}>
          <Text style={styles.commitLabel}>Monthly commitment</Text>
          <Text style={styles.commitAmount}>{formatCurrency(monthlyAllocated)}</Text>
          {savingCapacity > 0 && (
            <Text style={styles.commitRemaining}>
              {formatCurrency(savingCapacity - monthlyAllocated)} of your{' '}
              {formatCurrency(savingCapacity)} capacity remains
            </Text>
          )}
        </View>
      )}
    </ScreenLayout>
  );
}

function Section({
  title,
  children,
  onEdit,
}: {
  title: string;
  children: React.ReactNode;
  onEdit?: () => void;
}) {
  return (
    <View style={sectionStyles.container}>
      <View style={sectionStyles.header}>
        <Text style={sectionStyles.title}>{title}</Text>
        {onEdit && (
          <TouchableOpacity onPress={onEdit}>
            <Text style={sectionStyles.edit}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={sectionStyles.body}>{children}</View>
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, bold && rowStyles.bold]}>{value}</Text>
    </View>
  );
}

const GOAL_TYPE_LABELS = {
  emergency_fund: '🛡️ Emergency fund',
  short_term: '✈️ Short-term savings',
  medium_term: '🏠 Medium-term project',
  long_term: '📈 Long-term wealth',
};

const sectionStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.base, overflow: 'hidden',
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundAlt, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, textTransform: 'uppercase', letterSpacing: 0.5 },
  edit: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: fontWeights.medium },
  body: { padding: spacing.base, gap: spacing.xs },
});

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  label: { fontSize: fontSizes.sm, color: colors.textSecondary },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  bold: { fontWeight: fontWeights.bold, fontSize: fontSizes.base },
});

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  productRow: {
    borderLeftWidth: 3, paddingLeft: spacing.sm, marginBottom: spacing.base,
  },
  productName: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, marginBottom: spacing.xs },
  chartSection: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, marginBottom: spacing.base,
  },
  chartTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.sm,
  },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm,
  },
  totalLabel: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: 2 },
  totalValue: { fontSize: fontSizes.base, fontWeight: fontWeights.bold, color: colors.text },
  commitCard: {
    backgroundColor: colors.primaryLight, borderRadius: radius.lg, padding: spacing.base, marginBottom: spacing.base,
  },
  commitLabel: { fontSize: fontSizes.sm, color: colors.primary, marginBottom: spacing.xs },
  commitAmount: { fontSize: fontSizes.xxl, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.xs },
  commitRemaining: { fontSize: fontSizes.xs, color: colors.textSecondary },
});
