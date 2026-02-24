import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import CurrencyInput from '../../../../shared/components/CurrencyInput';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore } from '../../store/onboardingStore';
import { formatCurrency, RATES, simulateDeposit } from '../../utils/simulatorEngine';
import { MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ProductConfig_Deposit'>;

const TERM_OPTIONS: { months: 3 | 6 | 12 | 18 | 24; label: string }[] = [
  { months: 3, label: '3 months' },
  { months: 6, label: '6 months' },
  { months: 12, label: '1 year' },
  { months: 18, label: '18 months' },
  { months: 24, label: '2 years' },
];

export default function ProductConfigDeposit() {
  const navigation = useNavigation<Nav>();
  const { addOrUpdateProduct } = useOnboardingStore();

  const [initialAmount, setInitialAmount] = useState(1000);
  const [termMonths, setTermMonths] = useState<3 | 6 | 12 | 18 | 24>(12);
  const [autoRenew, setAutoRenew] = useState(false);
  const [sourceAccountId, setSourceAccountId] = useState(MOCK_LINKED_ACCOUNTS[0].id);

  const rate = RATES.deposit[termMonths];
  const sim = initialAmount > 0 ? simulateDeposit(initialAmount, termMonths) : null;

  const isValid = initialAmount >= 100;

  const handleNext = () => {
    addOrUpdateProduct({
      type: 'deposit',
      termMonths,
      initialAmount,
      autoRenew,
      sourceAccountId,
    });
    navigation.navigate('RecurringSetup');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label="Continue" onPress={handleNext} disabled={!isValid} />}
    >
      <WizardProgressBar current={4} total={5} label="Term deposit" />

      <View style={styles.productHeader}>
        <View style={styles.productIcon}>
          <Text style={styles.productEmoji}>🔒</Text>
        </View>
        <View>
          <Text style={textStyles.screenTitle}>Term Deposit</Text>
          <Text style={[styles.rate, { color: colors.deposit }]}>
            {RATES.deposit[3]}–{RATES.deposit[24]}% p.a.
          </Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Deposits require an initial lump-sum and lock your money for the term duration.
          The rate is fixed and guaranteed.
        </Text>
      </View>

      {/* Term selection */}
      <Text style={styles.fieldLabel}>Term</Text>
      <View style={styles.termGrid}>
        {TERM_OPTIONS.map(({ months, label }) => {
          const r = RATES.deposit[months];
          const selected = termMonths === months;
          return (
            <TouchableOpacity
              key={months}
              style={[styles.termOption, selected && styles.termOptionSelected]}
              onPress={() => setTermMonths(months)}
              activeOpacity={0.8}
            >
              <Text style={[styles.termLabel, selected && styles.termLabelSelected]}>{label}</Text>
              <Text style={[styles.termRate, { color: selected ? colors.deposit : colors.textSecondary }]}>
                {r}%
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <CurrencyInput
        label="Initial deposit amount"
        value={initialAmount}
        onChange={setInitialAmount}
        hint="Minimum €100. Locked for the full term."
      />

      {/* Auto-renew */}
      <View style={styles.switchRow}>
        <View>
          <Text style={styles.switchLabel}>Auto-renew at maturity</Text>
          <Text style={styles.switchHint}>
            Re-invest principal + interest at the then-current rate
          </Text>
        </View>
        <Switch
          value={autoRenew}
          onValueChange={setAutoRenew}
          trackColor={{ true: colors.deposit, false: colors.border }}
          thumbColor={colors.white}
        />
      </View>

      {/* Source account */}
      <Text style={[styles.fieldLabel, { marginTop: spacing.base }]}>Transfer from</Text>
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

      {/* Maturity preview */}
      {sim && (
        <View style={styles.maturityCard}>
          <Text style={styles.maturityTitle}>At maturity</Text>
          <View style={styles.maturityRow}>
            <MRow label="Initial deposit" value={formatCurrency(initialAmount)} />
            <MRow label="Interest earned" value={`+${formatCurrency(sim.gains)}`} valueColor={colors.success} />
            <View style={styles.divider} />
            <MRow
              label={`You receive after ${termMonths} months`}
              value={formatCurrency(sim.projectedValue)}
              bold
            />
            <MRow label="Fixed rate" value={`${rate}% p.a.`} valueColor={colors.deposit} />
          </View>
        </View>
      )}
    </ScreenLayout>
  );
}

function MRow({ label, value, valueColor, bold }: { label: string; value: string; valueColor?: string; bold?: boolean }) {
  return (
    <View style={mStyles.row}>
      <Text style={mStyles.label}>{label}</Text>
      <Text style={[mStyles.value, valueColor ? { color: valueColor } : {}, bold && mStyles.bold]}>
        {value}
      </Text>
    </View>
  );
}

const mStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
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
    backgroundColor: colors.depositLight,
    alignItems: 'center', justifyContent: 'center',
  },
  productEmoji: { fontSize: 26 },
  rate: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, marginTop: 2 },
  infoBox: {
    backgroundColor: colors.depositLight, borderRadius: radius.md,
    padding: spacing.base, marginBottom: spacing.xl,
  },
  infoText: { fontSize: fontSizes.sm, color: colors.deposit, lineHeight: fontSizes.sm * 1.55 },
  fieldLabel: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.medium,
    color: colors.textSecondary, marginBottom: spacing.sm,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  termGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl,
  },
  termOption: {
    width: '30%', borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.border, padding: spacing.sm,
    alignItems: 'center', backgroundColor: colors.backgroundAlt,
  },
  termOptionSelected: {
    borderColor: colors.deposit, backgroundColor: colors.depositLight,
  },
  termLabel: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  termLabelSelected: { color: colors.deposit },
  termRate: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, marginTop: 2 },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.base, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border,
    marginBottom: spacing.base,
  },
  switchLabel: { fontSize: fontSizes.base, fontWeight: fontWeights.medium, color: colors.text },
  switchHint: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: 2, maxWidth: 240 },
  accountList: { gap: spacing.sm, marginBottom: spacing.xl },
  maturityCard: {
    backgroundColor: colors.depositLight, borderRadius: radius.lg, padding: spacing.base,
  },
  maturityTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold,
    color: colors.deposit, marginBottom: spacing.base,
  },
  maturityRow: { gap: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
});
