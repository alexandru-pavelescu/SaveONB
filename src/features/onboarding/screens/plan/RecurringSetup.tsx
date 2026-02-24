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
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore, selectMonthlyAllocated } from '../../store/onboardingStore';
import { formatCurrency } from '../../utils/simulatorEngine';
import { MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';

type Nav = StackNavigationProp<OnboardingStackParamList, 'RecurringSetup'>;

const DAY_OPTIONS = [1, 5, 10, 15, 20, 25];

export default function RecurringSetup() {
  const navigation = useNavigation<Nav>();
  const { setRecurringSetup } = useOnboardingStore();
  const monthlyAllocated = useOnboardingStore(selectMonthlyAllocated);

  const [enabled, setEnabled] = useState(false);
  const [amount, setAmount] = useState(monthlyAllocated);
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [sourceAccountId, setSourceAccountId] = useState(MOCK_LINKED_ACCOUNTS[0].id);

  const handleNext = () => {
    if (enabled && amount > 0) {
      setRecurringSetup({ amount, dayOfMonth, sourceAccountId });
    } else {
      setRecurringSetup(null);
    }
    navigation.navigate('PlanSummary');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerButtons}>
          <Button label="Skip for now" variant="ghost" onPress={handleNext} />
          <Button
            label="Set up standing order"
            onPress={() => { setEnabled(true); handleNext(); }}
            disabled={enabled && amount <= 0}
          />
        </View>
      }
    >
      <WizardProgressBar current={5} total={5} label="Recurring contributions" />
      <Text style={textStyles.screenTitle}>Automate{'\n'}your savings</Text>
      <Text style={styles.subtitle}>
        Set up a monthly standing order so your savings happen automatically.
        You can change or cancel this at any time.
      </Text>

      <View style={styles.optionRow}>
        <TouchableOpacity
          style={[styles.optionCard, !enabled && styles.optionCardSelected]}
          onPress={() => setEnabled(false)}
          activeOpacity={0.8}
        >
          <Text style={styles.optionEmoji}>⏭️</Text>
          <Text style={[styles.optionTitle, !enabled && { color: colors.primary }]}>
            I'll set it up later
          </Text>
          <Text style={styles.optionDesc}>
            Add a standing order from your bank settings after setup
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.optionCard, enabled && styles.optionCardSelected]}
          onPress={() => setEnabled(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.optionEmoji}>🔄</Text>
          <Text style={[styles.optionTitle, enabled && { color: colors.primary }]}>
            Set it up now
          </Text>
          <Text style={styles.optionDesc}>
            We'll schedule a monthly transfer from your linked account
          </Text>
        </TouchableOpacity>
      </View>

      {enabled && (
        <View style={styles.setupSection}>
          <CurrencyInput
            label="Monthly amount"
            value={amount}
            onChange={setAmount}
            hint={monthlyAllocated > 0 ? `Suggested: ${formatCurrency(monthlyAllocated)} (matches your plan)` : undefined}
            autoFocus
          />

          <Text style={styles.fieldLabel}>Transfer on day of month</Text>
          <View style={styles.dayGrid}>
            {DAY_OPTIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.dayOption, dayOfMonth === d && styles.dayOptionSelected]}
                onPress={() => setDayOfMonth(d)}
              >
                <Text style={[styles.dayText, dayOfMonth === d && styles.dayTextSelected]}>
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>From account</Text>
          {MOCK_LINKED_ACCOUNTS.map((acc) => (
            <TouchableOpacity
              key={acc.id}
              style={[styles.accountOption, sourceAccountId === acc.id && styles.accountOptionSelected]}
              onPress={() => setSourceAccountId(acc.id)}
            >
              <Text style={[styles.accountName, sourceAccountId === acc.id && { color: colors.primary }]}>
                {acc.bankName} ···{acc.lastFour}
              </Text>
              <Text style={styles.accountBalance}>{formatCurrency(acc.balance)}</Text>
            </TouchableOpacity>
          ))}

          {amount > 0 && (
            <View style={styles.confirmCard}>
              <Text style={styles.confirmText}>
                {formatCurrency(amount)} will be transferred on the {dayOfMonth}
                {ordinal(dayOfMonth)} of each month from{' '}
                {MOCK_LINKED_ACCOUNTS.find((a) => a.id === sourceAccountId)?.bankName}.
              </Text>
            </View>
          )}
        </View>
      )}
    </ScreenLayout>
  );
}

function ordinal(n: number): string {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  optionRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  optionCard: {
    flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg,
    padding: spacing.base, backgroundColor: colors.backgroundAlt,
  },
  optionCardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionEmoji: { fontSize: 24, marginBottom: spacing.sm },
  optionTitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.xs },
  optionDesc: { fontSize: fontSizes.xs, color: colors.textSecondary, lineHeight: fontSizes.xs * 1.5 },
  setupSection: { gap: spacing.base },
  fieldLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm,
  },
  dayGrid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.base },
  dayOption: {
    width: 44, height: 44, borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.backgroundAlt,
  },
  dayOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  dayText: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  dayTextSelected: { color: colors.primary },
  accountOption: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.base, backgroundColor: colors.backgroundAlt, marginBottom: spacing.sm,
  },
  accountOptionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  accountName: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  accountBalance: { fontSize: fontSizes.sm, color: colors.textSecondary },
  confirmCard: {
    backgroundColor: colors.successLight, borderRadius: radius.md, padding: spacing.base,
  },
  confirmText: { fontSize: fontSizes.sm, color: colors.success, lineHeight: fontSizes.sm * 1.5 },
  footerButtons: { gap: spacing.sm },
});
