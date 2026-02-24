import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { RATES } from '../../utils/simulatorEngine';

export default function ExploreDetailSavings() {
  const navigation = useNavigation();
  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Open a savings account"
          onPress={() => (navigation as any).navigate('FinancialProfileSimple', {})}
        />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>💰</Text>
        <Text style={textStyles.screenTitle}>Savings Account</Text>
        <View style={[styles.rateBadge, { backgroundColor: colors.savingsLight }]}>
          <Text style={[styles.rateText, { color: colors.savings }]}>
            {RATES.savings_account}% interest p.a.
          </Text>
        </View>
      </View>

      <Section title="What is it?">
        A savings account is a flexible deposit account where your money earns interest every month.
        Unlike a term deposit, there's no lock-in — you can withdraw or top up whenever you want.
      </Section>
      <Section title="When should I use it?">
        • Building an emergency fund{'\n'}
        • Saving for something with no fixed date{'\n'}
        • Parking money while you decide what to do with it{'\n'}
        • Short-term savings under 1 year
      </Section>
      <Section title="How does it work?">
        You open the account, contribute any amount, and interest accrues monthly on your balance.
        The annual rate is {RATES.savings_account}% — credited to your account each month.
      </Section>
      <Section title="What's the catch?">
        The rate can change over time (it's not fixed). For longer horizons, a deposit or mutual
        fund will typically outperform a savings account.
      </Section>
      <FAQ q="Is my money safe?" a={`Yes. Savings accounts are protected by the Deposit Guarantee Scheme up to €100,000.`} />
      <FAQ q="Can I open multiple savings accounts?" a="Yes, you can open several with different names and purposes — e.g. 'Holiday fund', 'Emergency fund'." />
      <FAQ q="Is there a minimum balance?" a="No minimum balance required to keep the account open." />
    </ScreenLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={secStyles.container}>
      <Text style={secStyles.title}>{title}</Text>
      <Text style={secStyles.body}>{children}</Text>
    </View>
  );
}

function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <View style={faqStyles.container}>
      <Text style={faqStyles.q}>Q: {q}</Text>
      <Text style={faqStyles.a}>{a}</Text>
    </View>
  );
}

const secStyles = StyleSheet.create({
  container: { marginBottom: spacing.base },
  title: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.xs },
  body: { fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: fontSizes.sm * 1.6 },
});

const faqStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.md,
    padding: spacing.base, marginBottom: spacing.sm,
  },
  q: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.xs },
  a: { fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: fontSizes.sm * 1.5 },
});

const styles = StyleSheet.create({
  hero: { alignItems: 'flex-start', marginBottom: spacing.xl },
  heroEmoji: { fontSize: 40, marginBottom: spacing.sm },
  rateBadge: { borderRadius: radius.full, paddingHorizontal: spacing.base, paddingVertical: spacing.xs, marginTop: spacing.sm },
  rateText: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold },
});
