import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import CurrencyInput from '../../../../shared/components/CurrencyInput';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import GoalProjectionChart from '../../components/GoalProjectionChart';
import {
  formatCurrency,
  simulateDeposit,
  simulateMutualFund,
  simulateSavingsAccount,
  SimulationResult,
} from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ExploreSimulator'>;

const HORIZON_OPTIONS = [6, 12, 24, 36, 60, 120];

export default function ExploreSimulator() {
  const navigation = useNavigation<Nav>();
  const [monthly, setMonthly] = useState(200);
  const [horizonMonths, setHorizons] = useState(24);

  const savingsSim = monthly > 0 ? simulateSavingsAccount(monthly, horizonMonths) : null;
  const depositSim = monthly > 0 ? simulateDeposit(monthly * horizonMonths, horizonMonths) : null;
  const fundConservative = monthly > 0 ? simulateMutualFund(monthly, horizonMonths, 'conservative') : null;
  const fundModerate = monthly > 0 ? simulateMutualFund(monthly, horizonMonths, 'moderate') : null;
  const fundAggressive = monthly > 0 ? simulateMutualFund(monthly, horizonMonths, 'aggressive') : null;

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Set up my plan"
          onPress={() => navigation.navigate('FinancialProfileSimple', {})}
        />
      }
    >
      <Text style={textStyles.screenTitle}>Simulator</Text>
      <Text style={styles.subtitle}>
        Try different amounts and horizons to see what each product could return.
      </Text>

      <CurrencyInput
        label="Monthly amount"
        value={monthly}
        onChange={setMonthly}
        autoFocus
      />

      <Text style={styles.horizonLabel}>Horizon</Text>
      <View style={styles.horizonRow}>
        {HORIZON_OPTIONS.map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.horizonOption, horizonMonths === m && styles.horizonSelected]}
            onPress={() => setHorizons(m)}
          >
            <Text style={[styles.horizonText, horizonMonths === m && styles.horizonTextSelected]}>
              {m < 12 ? `${m}m` : `${m / 12}y`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {monthly > 0 && (
        <>
          <SimRow sim={savingsSim!} color={colors.savings} label="💰 Savings Account" />
          <SimRow
            sim={depositSim!}
            color={colors.deposit}
            label="🔒 Term Deposit"
            note={`Lump sum of ${formatCurrency(monthly * horizonMonths)}`}
          />

          <Text style={styles.fundHeader}>📊 Mutual Fund scenarios</Text>
          <View style={styles.fundScenarios}>
            <FundScenario label="Conservative" sim={fundConservative!} />
            <FundScenario label="Moderate" sim={fundModerate!} />
            <FundScenario label="Aggressive" sim={fundAggressive!} />
          </View>

          {/* Combined chart for savings vs moderate fund */}
          <View style={styles.chartSection}>
            <Text style={styles.chartTitle}>Savings vs Fund (moderate)</Text>
            <GoalProjectionChart
              points={fundModerate!.points}
              color={colors.fund}
              width={340}
              height={130}
            />
          </View>

          <Text style={styles.disclaimer}>
            Past performance of funds is not a guarantee of future returns.
            Deposit and savings rates shown are indicative and subject to change.
          </Text>
        </>
      )}
    </ScreenLayout>
  );
}

function SimRow({
  sim, color, label, note,
}: { sim: SimulationResult; color: string; label: string; note?: string }) {
  return (
    <View style={[simStyles.card, { borderLeftColor: color }]}>
      <View style={simStyles.header}>
        <Text style={simStyles.label}>{label}</Text>
        <Text style={[simStyles.value, { color }]}>{formatCurrency(sim.projectedValue)}</Text>
      </View>
      <View style={simStyles.details}>
        <Text style={simStyles.detail}>Contributed: {formatCurrency(sim.totalContributed)}</Text>
        <Text style={[simStyles.detail, { color: colors.success }]}>
          Gains: +{formatCurrency(sim.gains)}
        </Text>
      </View>
      {note && <Text style={simStyles.note}>{note}</Text>}
      <Text style={simStyles.rate}>{sim.rateLabel}</Text>
    </View>
  );
}

function FundScenario({ label, sim }: { label: string; sim: SimulationResult }) {
  return (
    <View style={fsStyles.item}>
      <Text style={fsStyles.label}>{label}</Text>
      <Text style={fsStyles.value}>{formatCurrency(sim.projectedValue)}</Text>
      <Text style={fsStyles.rate}>{sim.rateLabel}</Text>
    </View>
  );
}

const simStyles = StyleSheet.create({
  card: {
    borderLeftWidth: 3, backgroundColor: colors.backgroundAlt,
    borderRadius: radius.md, padding: spacing.base, marginBottom: spacing.base,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  label: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text },
  value: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold },
  details: { flexDirection: 'row', gap: spacing.base },
  detail: { fontSize: fontSizes.xs, color: colors.textSecondary },
  note: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: spacing.xs, fontStyle: 'italic' },
  rate: { fontSize: fontSizes.xs, color: colors.textDisabled, marginTop: spacing.xs },
});

const fsStyles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center', padding: spacing.sm, backgroundColor: colors.backgroundAlt, borderRadius: radius.md },
  label: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: 4 },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.text },
  rate: { fontSize: 9, color: colors.textDisabled, marginTop: 2, textAlign: 'center' },
});

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  horizonLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm,
  },
  horizonRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl, flexWrap: 'wrap' },
  horizonOption: {
    paddingHorizontal: spacing.base, height: 36, borderRadius: radius.full,
    borderWidth: 1.5, borderColor: colors.border, alignItems: 'center',
    justifyContent: 'center', backgroundColor: colors.backgroundAlt,
  },
  horizonSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  horizonText: { fontSize: fontSizes.sm, color: colors.text, fontWeight: fontWeights.medium },
  horizonTextSelected: { color: colors.primary },
  fundHeader: {
    fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text,
    marginBottom: spacing.sm,
  },
  fundScenarios: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  chartSection: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, marginBottom: spacing.base,
  },
  chartTitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.sm },
  disclaimer: {
    fontSize: fontSizes.xs, color: colors.textDisabled,
    lineHeight: fontSizes.xs * 1.5, textAlign: 'center', marginTop: spacing.sm,
  },
});
