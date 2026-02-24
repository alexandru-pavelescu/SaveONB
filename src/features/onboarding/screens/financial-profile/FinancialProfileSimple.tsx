import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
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
import { formatCurrency } from '../../utils/simulatorEngine';
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore } from '../../store/onboardingStore';

type Nav = StackNavigationProp<OnboardingStackParamList, 'FinancialProfileSimple'>;
type Route = RouteProp<OnboardingStackParamList, 'FinancialProfileSimple'>;

export default function FinancialProfileSimple() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { setFinancialProfile, financialProfile, path } = useOnboardingStore();

  const [income, setIncome] = useState(financialProfile.netMonthlyIncome ?? 0);
  const [expenses, setExpenses] = useState(financialProfile.totalMonthlyExpenses ?? 0);
  const [showDetail, setShowDetail] = useState(false);

  const savingCapacity = Math.max(0, income - expenses);
  const isValid = income > 0 && expenses > 0 && income > expenses;

  const handleNext = () => {
    setFinancialProfile({ netMonthlyIncome: income, totalMonthlyExpenses: expenses });
    const returnTo = route.params?.returnTo;
    if (returnTo) {
      navigation.navigate(returnTo as any);
    } else {
      navigation.navigate('GoalTypeSelect');
    }
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Continue"
          onPress={handleNext}
          disabled={!isValid}
        />
      }
    >
      <WizardProgressBar current={1} total={5} label="Financial profile" />

      <Text style={textStyles.screenTitle}>What can you{'\n'}save each month?</Text>
      <Text style={styles.subtitle}>
        We'll use this to size your plan and check if your goals are realistic.
      </Text>

      <View style={styles.inputs}>
        <CurrencyInput
          label="Net monthly income"
          value={income}
          onChange={setIncome}
          hint="After tax, all sources combined"
          autoFocus
        />
        <CurrencyInput
          label="Monthly expenses"
          value={expenses}
          onChange={setExpenses}
          hint="Rent, food, transport, subscriptions…"
          maxValue={income || undefined}
        />
      </View>

      {/* Live capacity card */}
      {income > 0 && expenses > 0 && (
        <View
          style={[
            styles.capacityCard,
            { backgroundColor: isValid ? colors.primaryLight : colors.dangerLight },
          ]}
        >
          {isValid ? (
            <>
              <Text style={styles.capacityLabel}>Available to save</Text>
              <Text style={[styles.capacityAmount, { color: colors.primary }]}>
                {formatCurrency(savingCapacity)} / month
              </Text>
              <Text style={styles.capacityNote}>
                That's {formatCurrency(savingCapacity * 12)} per year
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.capacityLabel, { color: colors.danger }]}>
                Expenses exceed income
              </Text>
              <Text style={styles.capacityNote}>
                Check your numbers — expenses can't be higher than income.
              </Text>
            </>
          )}
        </View>
      )}

      {/* Detail toggle */}
      <TouchableOpacity
        style={styles.detailToggle}
        onPress={() => {
          setFinancialProfile({ netMonthlyIncome: income, totalMonthlyExpenses: expenses });
          navigation.navigate('FinancialProfileDetailed');
        }}
      >
        <Text style={styles.detailText}>
          Add income sources & expense breakdown →
        </Text>
        <Text style={styles.detailHint}>Optional — helps us give better advice</Text>
      </TouchableOpacity>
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
  inputs: {
    gap: spacing.base,
    marginBottom: spacing.base,
  },
  capacityCard: {
    borderRadius: radius.md,
    padding: spacing.base,
    marginBottom: spacing.xl,
  },
  capacityLabel: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  capacityAmount: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.xs,
  },
  capacityNote: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  detailToggle: {
    paddingVertical: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailText: {
    fontSize: fontSizes.sm,
    color: colors.primary,
    fontWeight: fontWeights.medium,
  },
  detailHint: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
