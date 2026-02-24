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
import { ExpenseCategoryType, IncomeSource } from '../../../../types/onboarding';
import { useOnboardingStore } from '../../store/onboardingStore';
import { formatCurrency } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'FinancialProfileDetailed'>;

const EXPENSE_CATEGORIES: { key: ExpenseCategoryType; label: string; emoji: string }[] = [
  { key: 'housing', label: 'Housing', emoji: '🏠' },
  { key: 'transport', label: 'Transport', emoji: '🚗' },
  { key: 'food', label: 'Food & dining', emoji: '🛒' },
  { key: 'subscriptions', label: 'Subscriptions', emoji: '📱' },
  { key: 'healthcare', label: 'Healthcare', emoji: '🏥' },
  { key: 'education', label: 'Education', emoji: '📚' },
  { key: 'leisure', label: 'Leisure', emoji: '🎭' },
  { key: 'other', label: 'Other', emoji: '💡' },
];

export default function FinancialProfileDetailed() {
  const navigation = useNavigation<Nav>();
  const { financialProfile, setFinancialProfile } = useOnboardingStore();

  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>(
    financialProfile.incomeSources ?? [{ id: '1', label: 'Salary', amount: 0 }]
  );
  const [expenseAmounts, setExpenseAmounts] = useState<Record<ExpenseCategoryType, number>>(
    () => {
      const init = {} as Record<ExpenseCategoryType, number>;
      EXPENSE_CATEGORIES.forEach(({ key }) => {
        const found = financialProfile.expenseCategories?.find((e) => e.category === key);
        init[key] = found?.amount ?? 0;
      });
      return init;
    }
  );

  const totalIncome = incomeSources.reduce((s, i) => s + i.amount, 0);
  const totalExpenses = Object.values(expenseAmounts).reduce((s, v) => s + v, 0);
  const capacity = Math.max(0, totalIncome - totalExpenses);

  const addIncomeSource = () => {
    setIncomeSources((prev) => [
      ...prev,
      { id: String(Date.now()), label: `Source ${prev.length + 1}`, amount: 0 },
    ]);
  };

  const updateIncomeAmount = (id: string, amount: number) => {
    setIncomeSources((prev) => prev.map((s) => (s.id === id ? { ...s, amount } : s)));
  };

  const handleSave = () => {
    setFinancialProfile({
      netMonthlyIncome: totalIncome,
      totalMonthlyExpenses: totalExpenses,
      incomeSources,
      expenseCategories: EXPENSE_CATEGORIES.map(({ key, label }) => ({
        category: key,
        label,
        amount: expenseAmounts[key],
      })),
    });
    navigation.goBack();
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button label="Save & go back" onPress={handleSave} />
      }
    >
      <Text style={textStyles.screenTitle}>Detailed breakdown</Text>
      <Text style={styles.subtitle}>
        Fill in as many fields as you like. Skip what doesn't apply.
      </Text>

      {/* Income Sources */}
      <Text style={styles.sectionTitle}>Income sources</Text>
      {incomeSources.map((src) => (
        <CurrencyInput
          key={src.id}
          label={src.label}
          value={src.amount}
          onChange={(v) => updateIncomeAmount(src.id, v)}
        />
      ))}
      <TouchableOpacity style={styles.addButton} onPress={addIncomeSource}>
        <Text style={styles.addButtonText}>+ Add income source</Text>
      </TouchableOpacity>

      {/* Expense Categories */}
      <Text style={[styles.sectionTitle, { marginTop: spacing.xxl }]}>Monthly expenses</Text>
      {EXPENSE_CATEGORIES.map(({ key, label, emoji }) => (
        <CurrencyInput
          key={key}
          label={`${emoji} ${label}`}
          value={expenseAmounts[key]}
          onChange={(v) => setExpenseAmounts((prev) => ({ ...prev, [key]: v }))}
        />
      ))}

      {/* Summary */}
      <View style={styles.summaryCard}>
        <Row label="Total income" value={totalIncome} color={colors.success} />
        <Row label="Total expenses" value={totalExpenses} color={colors.danger} />
        <View style={styles.divider} />
        <Row
          label="Saving capacity"
          value={capacity}
          color={capacity > 0 ? colors.primary : colors.danger}
          bold
        />
      </View>
    </ScreenLayout>
  );
}

function Row({
  label,
  value,
  color,
  bold,
}: {
  label: string;
  value: number;
  color: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && styles.summaryLabelBold]}>{label}</Text>
      <Text style={[styles.summaryValue, { color }, bold && styles.summaryValueBold]}>
        {formatCurrency(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.base,
  },
  addButton: {
    paddingVertical: spacing.sm,
  },
  addButtonText: {
    fontSize: fontSizes.sm,
    color: colors.primary,
    fontWeight: fontWeights.medium,
  },
  summaryCard: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.md,
    padding: spacing.base,
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  summaryLabelBold: {
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  summaryValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
  },
  summaryValueBold: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.bold,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
});
