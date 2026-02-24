import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, shadows, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { useOnboardingStore } from '../../store/onboardingStore';
import { formatCurrency } from '../../utils/simulatorEngine';
import WizardProgressBar from '../../components/WizardProgressBar';

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalConfig_Emergency'>;

const MONTH_OPTIONS = [3, 6, 9, 12] as const;

export default function GoalConfigEmergency() {
  const navigation = useNavigation<Nav>();
  const { setGoal, financialProfile } = useOnboardingStore();
  const [selectedMonths, setSelectedMonths] = useState<3 | 6 | 9 | 12>(3);

  const expenses = financialProfile.totalMonthlyExpenses ?? 0;
  const targetAmount = expenses * selectedMonths;

  const handleNext = () => {
    setGoal({
      type: 'emergency_fund',
      targetMonths: selectedMonths,
      targetAmount,
    });
    navigation.navigate('ProductSelection');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Choose a product" onPress={handleNext} />}
    >
      <WizardProgressBar current={3} total={5} label="Goal setup" />
      <Text style={textStyles.screenTitle}>Your emergency{'\n'}fund</Text>
      <Text style={styles.subtitle}>
        An emergency fund covers unexpected expenses without disrupting your life.
        The standard recommendation is 3–6 months of expenses.
      </Text>

      <Text style={styles.question}>How many months of expenses to cover?</Text>
      <View style={styles.optionGrid}>
        {MONTH_OPTIONS.map((m) => (
          <TouchableOpacity
            key={m}
            style={[
              styles.option,
              shadows.card,
              selectedMonths === m && styles.optionSelected,
            ]}
            onPress={() => setSelectedMonths(m)}
            activeOpacity={0.8}
          >
            <Text style={[styles.optionMonths, selectedMonths === m && styles.selectedText]}>
              {m}
            </Text>
            <Text style={[styles.optionLabel, selectedMonths === m && styles.selectedSubText]}>
              months
            </Text>
            {m === 3 && <Text style={styles.optionTag}>Minimum</Text>}
            {m === 6 && <Text style={[styles.optionTag, styles.optionTagPrimary]}>Recommended</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* Target amount */}
      {expenses > 0 ? (
        <View style={styles.targetCard}>
          <Text style={styles.targetLabel}>Your target</Text>
          <Text style={styles.targetAmount}>{formatCurrency(targetAmount)}</Text>
          <Text style={styles.targetNote}>
            Based on {formatCurrency(expenses)}/month expenses × {selectedMonths} months
          </Text>
        </View>
      ) : (
        <View style={styles.targetCard}>
          <Text style={styles.targetNote}>
            Complete your financial profile to see a personalised target amount.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('FinancialProfileSimple', { returnTo: 'GoalConfig_Emergency' })}
          >
            <Text style={styles.profileLink}>Add income & expenses →</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.tip}>
        <Text style={styles.tipEmoji}>💡</Text>
        <Text style={styles.tipText}>
          Emergency funds belong in a savings account — accessible anytime, earning interest while
          waiting to be needed.
        </Text>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  question: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: spacing.base,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  option: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: colors.backgroundCard,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.base,
    alignItems: 'center',
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionMonths: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  optionLabel: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  selectedText: {
    color: colors.primary,
  },
  selectedSubText: {
    color: colors.primary,
  },
  optionTag: {
    fontSize: 9,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontWeight: fontWeights.medium,
  },
  optionTagPrimary: {
    color: colors.primary,
  },
  targetCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.base,
    marginBottom: spacing.xl,
  },
  targetLabel: {
    fontSize: fontSizes.sm,
    color: colors.primary,
    fontWeight: fontWeights.medium,
    marginBottom: spacing.xs,
  },
  targetAmount: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  targetNote: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  profileLink: {
    fontSize: fontSizes.sm,
    color: colors.primary,
    fontWeight: fontWeights.medium,
    marginTop: spacing.sm,
  },
  tip: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.md,
    padding: spacing.base,
  },
  tipEmoji: {
    fontSize: 16,
  },
  tipText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: fontSizes.sm * 1.6,
  },
});
