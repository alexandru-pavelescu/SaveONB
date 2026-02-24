import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import CurrencyInput from '../../../../shared/components/CurrencyInput';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { RiskProfile } from '../../../../types/onboarding';
import WizardProgressBar from '../../components/WizardProgressBar';
import SavingCapacityMeter from '../../components/SavingCapacityMeter';
import GoalProjectionChart from '../../components/GoalProjectionChart';
import { selectRemainingCapacity, useOnboardingStore } from '../../store/onboardingStore';
import { MOCK_FUNDS, MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';
import { formatCurrency, simulateMutualFund } from '../../utils/simulatorEngine';
import { getGoalHorizonMonths } from '../../utils/goalCalculations';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ProductConfig_MutualFund'>;

export default function ProductConfigMutualFund() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<{ ProductConfig_MutualFund: { fundId?: string; riskProfile?: RiskProfile } }, 'ProductConfig_MutualFund'>>();

  const { addOrUpdateProduct, goal } = useOnboardingStore();
  const remaining = useOnboardingStore(selectRemainingCapacity);

  const riskProfile: RiskProfile = route.params?.riskProfile ?? 'moderate';
  const fund = MOCK_FUNDS[riskProfile];

  const [monthly, setMonthly] = useState(Math.max(0, Math.floor(remaining)));
  const [initial, setInitial] = useState(0);
  const [sourceAccountId, setSourceAccountId] = useState(MOCK_LINKED_ACCOUNTS[0].id);

  const horizonMonths = goal ? getGoalHorizonMonths(goal) : 60;
  const sim = (monthly > 0 || initial > 0)
    ? simulateMutualFund(monthly + (initial / horizonMonths), horizonMonths, riskProfile)
    : null;

  const isValid = monthly > 0 || initial > 0;

  const handleNext = () => {
    addOrUpdateProduct({
      type: 'mutual_fund',
      riskProfile,
      fundId: fund.id,
      monthlyContribution: monthly > 0 ? monthly : undefined,
      initialAmount: initial > 0 ? initial : undefined,
      sourceAccountId,
    });
    navigation.navigate('RecurringSetup');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Continue" onPress={handleNext} disabled={!isValid} />}
    >
      <WizardProgressBar current={4} total={5} label="Mutual fund" />

      <View style={styles.productHeader}>
        <View style={styles.productIcon}>
          <Text style={styles.productEmoji}>📊</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={textStyles.sectionTitle}>{fund.name}</Text>
          <Text style={[styles.risk, { color: colors.fund }]}>{fund.riskLabel}</Text>
        </View>
      </View>

      <SavingCapacityMeter />

      <CurrencyInput
        label="Monthly investment"
        value={monthly}
        onChange={setMonthly}
        hint={remaining > 0 ? `Up to ${formatCurrency(remaining)} available` : 'Set to 0 to use a one-time deposit only'}
      />

      <CurrencyInput
        label="One-time initial investment (optional)"
        value={initial}
        onChange={setInitial}
        hint="Optional lump sum to start with"
      />

      {/* Source account */}
      <Text style={styles.fieldLabel}>Transfer from</Text>
      <View style={styles.accountList}>
        {MOCK_LINKED_ACCOUNTS.map((acc) => (
          <Button
            key={acc.id}
            label={`${acc.bankName} ···${acc.lastFour}  ${formatCurrency(acc.balance)}`}
            variant={sourceAccountId === acc.id ? 'primary' : 'secondary'}
            onPress={() => setSourceAccountId(acc.id)}
            fullWidth
          />
        ))}
      </View>

      {/* Projection */}
      {sim && (
        <View style={styles.projCard}>
          <Text style={styles.projTitle}>Projected growth</Text>
          <Text style={styles.projDisclaimer}>
            Past performance — not a guarantee of future returns
          </Text>
          <GoalProjectionChart
            points={sim.points}
            color={colors.fund}
            width={320}
            height={120}
          />
          <View style={styles.projSummary}>
            <PRow label="You invest" value={formatCurrency(sim.totalContributed)} />
            <PRow label="Estimated gains (mid)" value={`+${formatCurrency(sim.gains)}`} valueColor={colors.success} />
            <View style={styles.divider} />
            <PRow label="Estimated portfolio value" value={formatCurrency(sim.projectedValue)} bold />
            <PRow
              label="Range (worst–best)"
              value={`${formatCurrency(sim.projectedValueWorst ?? 0)} – ${formatCurrency(sim.projectedValueBest ?? 0)}`}
              valueColor={colors.textSecondary}
            />
          </View>
        </View>
      )}
    </ScreenLayout>
  );
}

function PRow({ label, value, valueColor, bold }: { label: string; value: string; valueColor?: string; bold?: boolean }) {
  return (
    <View style={pStyles.row}>
      <Text style={pStyles.label}>{label}</Text>
      <Text style={[pStyles.value, valueColor ? { color: valueColor } : {}, bold && pStyles.bold]}>
        {value}
      </Text>
    </View>
  );
}

const pStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  label: { fontSize: fontSizes.sm, color: colors.textSecondary, flex: 1 },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  bold: { fontWeight: fontWeights.bold, fontSize: fontSizes.base, color: colors.text },
});

const styles = StyleSheet.create({
  productHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.base, marginBottom: spacing.base,
  },
  productIcon: {
    width: 52, height: 52, borderRadius: radius.md,
    backgroundColor: colors.fundLight, alignItems: 'center', justifyContent: 'center',
  },
  productEmoji: { fontSize: 26 },
  headerText: { flex: 1 },
  risk: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, marginTop: 2 },
  fieldLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.textSecondary,
    marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  accountList: { gap: spacing.sm, marginBottom: spacing.xl },
  projCard: {
    backgroundColor: colors.fundLight, borderRadius: radius.lg, padding: spacing.base,
  },
  projTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.fund, marginBottom: spacing.xs,
  },
  projDisclaimer: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: spacing.base, fontStyle: 'italic' },
  projSummary: { marginTop: spacing.sm, gap: 4 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
});
