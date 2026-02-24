import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { ProductType } from '../../../../types/onboarding';
import { useOnboardingStore } from '../../store/onboardingStore';
import { MOCK_FUNDS, MOCK_LINKED_ACCOUNTS } from '../../utils/mockData';
import { formatCurrency } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'PlanConfirm'>;

const PRODUCT_NAMES: Record<ProductType, string> = {
  savings_account: 'Savings Account',
  deposit: 'Term Deposit',
  mutual_fund: 'Mutual Fund',
};

export default function PlanConfirm() {
  const navigation = useNavigation<Nav>();
  const { products, recurringSetup, reset } = useOnboardingStore();

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToRisk, setAgreedToRisk] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasFund = products.some((p) => p.type === 'mutual_fund');
  const canProceed = agreedToTerms && (!hasFund || agreedToRisk);

  // Build list of actions to execute
  const actions: { label: string; detail: string; type: 'open' | 'transfer' }[] = [];
  products.forEach((p) => {
    actions.push({ label: `Open ${PRODUCT_NAMES[p.type]}`, detail: '', type: 'open' });
    if (p.type === 'savings_account') {
      const src = MOCK_LINKED_ACCOUNTS.find((a) => a.id === p.sourceAccountId);
      actions.push({
        label: 'Transfer initial funds',
        detail: `${formatCurrency(0)} from ${src?.bankName ?? 'linked account'}`,
        type: 'transfer',
      });
    }
    if (p.type === 'deposit') {
      const src = MOCK_LINKED_ACCOUNTS.find((a) => a.id === p.sourceAccountId);
      actions.push({
        label: `Transfer ${formatCurrency(p.initialAmount)}`,
        detail: `From ${src?.bankName ?? 'linked account'} → Deposit`,
        type: 'transfer',
      });
    }
    if (p.type === 'mutual_fund' && p.initialAmount) {
      const src = MOCK_LINKED_ACCOUNTS.find((a) => a.id === p.sourceAccountId);
      actions.push({
        label: `Transfer ${formatCurrency(p.initialAmount)}`,
        detail: `From ${src?.bankName ?? 'linked account'} → ${MOCK_FUNDS[p.riskProfile].name}`,
        type: 'transfer',
      });
    }
  });
  if (recurringSetup) {
    const src = MOCK_LINKED_ACCOUNTS.find((a) => a.id === recurringSetup.sourceAccountId);
    actions.push({
      label: `Set up standing order`,
      detail: `${formatCurrency(recurringSetup.amount)}/month on the ${recurringSetup.dayOfMonth}th from ${src?.bankName ?? 'linked account'}`,
      type: 'transfer',
    });
  }

  const handleActivate = async () => {
    setLoading(true);
    // Mock: simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1800));
    setLoading(false);
    navigation.navigate('GoalsHub');
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Activate my plan"
          onPress={handleActivate}
          disabled={!canProceed}
          loading={loading}
        />
      }
    >
      <Text style={textStyles.screenTitle}>Almost{'\n'}there</Text>
      <Text style={styles.subtitle}>
        Review the actions we're about to take, accept the terms, and activate your plan.
      </Text>

      {/* Actions list */}
      <Text style={styles.sectionTitle}>What we'll do</Text>
      <View style={styles.actionsList}>
        {actions.map((action, i) => (
          <View key={i} style={styles.actionRow}>
            <View style={[styles.actionDot, { backgroundColor: action.type === 'open' ? colors.primary : colors.savings }]} />
            <View style={styles.actionText}>
              <Text style={styles.actionLabel}>{action.label}</Text>
              {action.detail ? <Text style={styles.actionDetail}>{action.detail}</Text> : null}
            </View>
          </View>
        ))}
      </View>

      {/* Terms */}
      <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>Terms & conditions</Text>
      <View style={styles.checkboxes}>
        <Checkbox
          checked={agreedToTerms}
          onToggle={() => setAgreedToTerms((v) => !v)}
          label="I have read and accept the General Terms & Conditions and the Key Information Documents for each product."
        />
        {hasFund && (
          <Checkbox
            checked={agreedToRisk}
            onToggle={() => setAgreedToRisk((v) => !v)}
            label="I understand that past performance of the mutual fund does not guarantee future returns, and I may lose part of my investment."
          />
        )}
      </View>

      <Text style={styles.legalNote}>
        By activating, you authorise the transfers and account openings listed above. Deposits are
        protected by the Deposit Guarantee Scheme up to €100,000. Mutual fund investments are not
        covered by the DGS.
      </Text>
    </ScreenLayout>
  );
}

function Checkbox({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <TouchableOpacity style={cbStyles.row} onPress={onToggle} activeOpacity={0.8}>
      <View style={[cbStyles.box, checked && cbStyles.boxChecked]}>
        {checked && <Text style={cbStyles.check}>✓</Text>}
      </View>
      <Text style={cbStyles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const cbStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.base },
  box: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 2,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 1,
  },
  boxChecked: { borderColor: colors.primary, backgroundColor: colors.primary },
  check: { color: colors.white, fontSize: 12, fontWeight: '700' },
  label: { flex: 1, fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: fontSizes.sm * 1.55 },
});

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.base,
  },
  actionsList: { gap: spacing.sm, marginBottom: spacing.base },
  actionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  actionDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  actionText: { flex: 1 },
  actionLabel: { fontSize: fontSizes.base, fontWeight: fontWeights.medium, color: colors.text },
  actionDetail: { fontSize: fontSizes.sm, color: colors.textSecondary, marginTop: 1 },
  checkboxes: {},
  legalNote: {
    fontSize: fontSizes.xs, color: colors.textDisabled,
    lineHeight: fontSizes.xs * 1.6, marginTop: spacing.xl, textAlign: 'center',
  },
});
