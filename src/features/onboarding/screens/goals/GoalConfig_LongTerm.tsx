import { useNavigation } from '@react-navigation/native';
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
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore } from '../../store/onboardingStore';
import { formatCurrency, RATES, simulateMutualFund } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalConfig_LongTerm'>;

const HORIZON_OPTIONS = [10, 15, 20, 25, 30];

export default function GoalConfigLongTerm() {
  const navigation = useNavigation<Nav>();
  const { setGoal } = useOnboardingStore();

  const [monthly, setMonthly] = useState(0);
  const [targetIncome, setTargetIncome] = useState(0);
  const [years, setYears] = useState(20);

  const months = years * 12;
  const projection = monthly > 0
    ? simulateMutualFund(monthly, months, 'moderate')
    : null;

  const isValid = monthly > 0;

  const handleNext = () => {
    setGoal({
      type: 'long_term',
      targetYears: years,
      monthlyContributionIntent: monthly,
      targetMonthlyRetirementIncome: targetIncome || undefined,
    });
    navigation.navigate('ProductSelection');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Choose a product" onPress={handleNext} disabled={!isValid} />}
    >
      <WizardProgressBar current={3} total={5} label="Goal setup" />
      <Text style={textStyles.screenTitle}>Long-term{'\n'}wealth building</Text>
      <Text style={styles.subtitle}>
        Growing your wealth over 10+ years. Mutual funds are typically the best fit here,
        using compounding to amplify your contributions.
      </Text>

      <CurrencyInput
        label="Monthly contribution"
        value={monthly}
        onChange={setMonthly}
        hint="How much can you invest each month?"
        autoFocus
      />

      <CurrencyInput
        label="Target monthly income at retirement (optional)"
        value={targetIncome}
        onChange={setTargetIncome}
        hint="If you have a retirement income target in mind"
      />

      {/* Horizon selector */}
      <Text style={styles.horizonLabel}>Investment horizon</Text>
      <View style={styles.horizonRow}>
        {HORIZON_OPTIONS.map((y) => (
          <View
            key={y}
            style={[
              styles.horizonOption,
              years === y && styles.horizonOptionSelected,
            ]}
          >
            <Text
              style={[styles.horizonOptionText, years === y && styles.horizonOptionTextSelected]}
              onPress={() => setYears(y)}
            >
              {y}y
            </Text>
          </View>
        ))}
      </View>

      {/* Projection */}
      {projection && (
        <View style={styles.projectionCard}>
          <Text style={styles.projectionTitle}>Projected outcome after {years} years</Text>
          <Text style={styles.projectionDisclaimer}>
            Based on a moderate fund — past performance, not a guarantee
          </Text>

          <View style={styles.projectionRow}>
            <View style={styles.projectionItem}>
              <Text style={styles.projectionItemLabel}>You contribute</Text>
              <Text style={styles.projectionItemValue}>
                {formatCurrency(projection.totalContributed)}
              </Text>
            </View>
            <View style={styles.projectionItem}>
              <Text style={styles.projectionItemLabel}>Estimated gains</Text>
              <Text style={[styles.projectionItemValue, { color: colors.success }]}>
                +{formatCurrency(projection.gains)}
              </Text>
            </View>
          </View>

          <View style={styles.projectionTotal}>
            <Text style={styles.projectionTotalLabel}>Estimated portfolio value</Text>
            <Text style={styles.projectionTotalValue}>
              {formatCurrency(projection.projectedValue)}
            </Text>
          </View>

          <View style={styles.rangeRow}>
            <Text style={styles.rangeText}>
              Range: {formatCurrency(projection.projectedValueWorst ?? 0)} –{' '}
              {formatCurrency(projection.projectedValueBest ?? 0)}
            </Text>
          </View>
        </View>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  horizonLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium,
    color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  horizonRow: {
    flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl,
  },
  horizonOption: {
    flex: 1, height: 44, borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.border, backgroundColor: colors.backgroundAlt,
    alignItems: 'center', justifyContent: 'center',
  },
  horizonOptionSelected: {
    borderColor: colors.primary, backgroundColor: colors.primaryLight,
  },
  horizonOptionText: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text,
  },
  horizonOptionTextSelected: { color: colors.primary },
  projectionCard: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, marginTop: spacing.sm,
  },
  projectionTitle: {
    fontSize: fontSizes.base, fontWeight: fontWeights.semibold,
    color: colors.text, marginBottom: spacing.xs,
  },
  projectionDisclaimer: {
    fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: spacing.base,
    fontStyle: 'italic',
  },
  projectionRow: {
    flexDirection: 'row', gap: spacing.base, marginBottom: spacing.base,
  },
  projectionItem: { flex: 1 },
  projectionItemLabel: {
    fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: spacing.xs,
  },
  projectionItemValue: {
    fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text,
  },
  projectionTotal: {
    backgroundColor: colors.primaryLight, borderRadius: radius.md,
    padding: spacing.base, marginBottom: spacing.sm,
  },
  projectionTotalLabel: {
    fontSize: fontSizes.sm, color: colors.primary, marginBottom: spacing.xs,
  },
  projectionTotalValue: {
    fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text,
  },
  rangeRow: {},
  rangeText: { fontSize: fontSizes.xs, color: colors.textSecondary },
});
