import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import CurrencyInput from '../../../../shared/components/CurrencyInput';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import WizardProgressBar from '../../components/WizardProgressBar';
import SavingCapacityMeter from '../../components/SavingCapacityMeter';
import GoalProjectionChart from '../../components/GoalProjectionChart';
import {
  selectRemainingCapacity,
  useOnboardingStore,
} from '../../store/onboardingStore';
import { formatCurrency, RATES, simulateSavingsAccount } from '../../utils/simulatorEngine';
import { getGoalHorizonMonths } from '../../utils/goalCalculations';
import { MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ProductConfig_Savings'>;

export default function ProductConfigSavings() {
  const navigation = useNavigation<Nav>();
  const { addOrUpdateProduct, goal } = useOnboardingStore();
  const remaining = useOnboardingStore(selectRemainingCapacity);

  const [accountName, setAccountName] = useState('My Savings');
  const [monthly, setMonthly] = useState(Math.max(0, Math.floor(remaining)));
  const [sourceAccountId, setSourceAccountId] = useState(MOCK_LINKED_ACCOUNTS[0].id);

  const horizonMonths = goal ? getGoalHorizonMonths(goal) : 12;
  const sim = monthly > 0 ? simulateSavingsAccount(monthly, horizonMonths) : null;

  const isValid = accountName.trim().length > 0 && monthly > 0;

  const handleNext = () => {
    addOrUpdateProduct({
      type: 'savings_account',
      monthlyContribution: monthly,
      accountName: accountName.trim(),
      sourceAccountId,
    });
    navigation.navigate('RecurringSetup');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Continue" onPress={handleNext} disabled={!isValid} />}
    >
      <WizardProgressBar current={4} total={5} label="Savings account" />

      <View style={styles.productHeader}>
        <View style={styles.productIcon}>
          <Text style={styles.productEmoji}>💰</Text>
        </View>
        <View>
          <Text style={textStyles.screenTitle}>Savings Account</Text>
          <Text style={[styles.rate, { color: colors.savings }]}>
            {RATES.savings_account}% interest p.a.
          </Text>
        </View>
      </View>

      <SavingCapacityMeter />

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Account name</Text>
        <TextInput
          style={styles.textInput}
          value={accountName}
          onChangeText={setAccountName}
          maxLength={30}
          placeholder="e.g. Holiday Fund"
          placeholderTextColor={colors.textDisabled}
        />
      </View>

      <CurrencyInput
        label="Monthly contribution"
        value={monthly}
        onChange={setMonthly}
        hint={remaining > 0 ? `Up to ${formatCurrency(remaining)} available` : undefined}
        maxValue={remaining > 0 ? remaining + monthly : undefined}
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
        <View style={styles.projectionSection}>
          <Text style={styles.projectionTitle}>Projected growth</Text>
          <GoalProjectionChart
            points={sim.points}
            color={colors.savings}
            width={320}
            height={120}
          />
          <View style={styles.projectionSummary}>
            <ProjRow label="Contributions" value={formatCurrency(sim.totalContributed)} />
            <ProjRow label="Interest earned" value={`+${formatCurrency(sim.gains)}`} valueColor={colors.success} />
            <ProjRow label="Total after {horizonMonths}m" value={formatCurrency(sim.projectedValue)} bold />
          </View>
        </View>
      )}
    </ScreenLayout>
  );
}

function ProjRow({ label, value, valueColor, bold }: { label: string; value: string; valueColor?: string; bold?: boolean }) {
  return (
    <View style={projStyles.row}>
      <Text style={projStyles.label}>{label}</Text>
      <Text style={[projStyles.value, valueColor ? { color: valueColor } : {}, bold && projStyles.bold]}>
        {value}
      </Text>
    </View>
  );
}

const projStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  label: { fontSize: fontSizes.sm, color: colors.textSecondary },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  bold: { fontWeight: fontWeights.bold, fontSize: fontSizes.base },
});

const styles = StyleSheet.create({
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.xl,
  },
  productIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.savingsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productEmoji: { fontSize: 26 },
  rate: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, marginTop: 2 },
  field: { marginBottom: spacing.base },
  fieldLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium,
    color: colors.textSecondary, marginBottom: spacing.xs,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  textInput: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.base, height: 52, fontSize: fontSizes.base,
    color: colors.text, backgroundColor: colors.backgroundAlt,
  },
  accountList: { gap: spacing.sm, marginBottom: spacing.xl },
  projectionSection: {
    backgroundColor: colors.savingsLight, borderRadius: radius.lg,
    padding: spacing.base, marginTop: spacing.base,
  },
  projectionTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold,
    color: colors.savings, marginBottom: spacing.base,
  },
  projectionSummary: { marginTop: spacing.sm, gap: spacing.xs },
});
