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
import { useOnboardingStore, selectSavingCapacity } from '../../store/onboardingStore';
import { calcMonthlyContributionNeeded, horizonLabel, monthsBetween } from '../../utils/goalCalculations';
import { formatCurrency, RATES } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalConfig_ShortTerm'>;

export default function GoalConfigShortTerm() {
  const navigation = useNavigation<Nav>();
  const { setGoal } = useOnboardingStore();
  const capacity = useOnboardingStore(selectSavingCapacity);

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState(0);
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 12);
    return d;
  });
  const [dateInput, setDateInput] = useState(
    targetDate.toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' })
  );

  const months = monthsBetween(new Date(), targetDate);
  const monthlyNeeded = targetAmount > 0
    ? calcMonthlyContributionNeeded(targetAmount, months, RATES.savings_account)
    : 0;
  const isFeasible = capacity <= 0 || monthlyNeeded <= capacity;
  const isValid = name.trim().length > 0 && targetAmount > 0 && months > 0;

  const handleDateInput = (text: string) => {
    setDateInput(text);
    // Accept MM/YYYY format
    const match = text.match(/^(\d{2})\/(\d{4})$/);
    if (match) {
      const d = new Date(parseInt(match[2]), parseInt(match[1]) - 1, 1);
      if (!isNaN(d.getTime()) && d > new Date()) {
        setTargetDate(d);
      }
    }
  };

  const handleNext = () => {
    setGoal({
      type: 'short_term',
      name: name.trim(),
      targetAmount,
      targetDate,
      monthlyContributionNeeded: monthlyNeeded,
    });
    navigation.navigate('ProductSelection');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button label="Choose a product" onPress={handleNext} disabled={!isValid} />
      }
    >
      <WizardProgressBar current={3} total={5} label="Goal setup" />
      <Text style={textStyles.screenTitle}>Short-term{'\n'}savings goal</Text>
      <Text style={styles.subtitle}>What are you saving for?</Text>

      {/* Goal name */}
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Goal name</Text>
        <TextInput
          style={styles.textInput}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Summer holiday, New laptop"
          placeholderTextColor={colors.textDisabled}
          autoFocus
          maxLength={40}
        />
      </View>

      <CurrencyInput
        label="Target amount"
        value={targetAmount}
        onChange={setTargetAmount}
        hint="How much do you need in total?"
      />

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Target date (MM/YYYY)</Text>
        <TextInput
          style={styles.textInput}
          value={dateInput}
          onChangeText={handleDateInput}
          placeholder="e.g. 06/2026"
          placeholderTextColor={colors.textDisabled}
          keyboardType="number-pad"
          maxLength={7}
        />
      </View>

      {/* Summary card */}
      {targetAmount > 0 && months > 0 && (
        <View
          style={[
            styles.summaryCard,
            !isFeasible && styles.summaryCardWarning,
          ]}
        >
          <Row label="Horizon" value={horizonLabel(months)} />
          <Row
            label="Monthly savings needed"
            value={formatCurrency(monthlyNeeded)}
            highlight
            warn={!isFeasible}
          />
          {capacity > 0 && (
            <Row
              label="Your saving capacity"
              value={formatCurrency(capacity)}
              sublabel={
                isFeasible
                  ? `${formatCurrency(capacity - monthlyNeeded)} left over`
                  : `${formatCurrency(monthlyNeeded - capacity)} over capacity`
              }
            />
          )}
        </View>
      )}
    </ScreenLayout>
  );
}

function Row({
  label,
  value,
  sublabel,
  highlight,
  warn,
}: {
  label: string;
  value: string;
  sublabel?: string;
  highlight?: boolean;
  warn?: boolean;
}) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <View style={rowStyles.right}>
        <Text
          style={[
            rowStyles.value,
            highlight && rowStyles.valueHighlight,
            warn && rowStyles.valueWarn,
          ]}
        >
          {value}
        </Text>
        {sublabel && <Text style={rowStyles.sublabel}>{sublabel}</Text>}
      </View>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  right: { alignItems: 'flex-end' },
  value: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  valueHighlight: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  valueWarn: {
    color: colors.danger,
  },
  sublabel: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
});

const styles = StyleSheet.create({
  subtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  field: {
    marginBottom: spacing.base,
  },
  fieldLabel: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    height: 52,
    fontSize: fontSizes.base,
    color: colors.text,
    backgroundColor: colors.backgroundAlt,
  },
  summaryCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.base,
    marginTop: spacing.base,
    gap: spacing.xs,
  },
  summaryCardWarning: {
    backgroundColor: colors.warningLight,
  },
});
