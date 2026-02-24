import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { RATES } from '../../utils/simulatorEngine';

const RATE_TABLE = [3, 6, 12, 18, 24] as const;

export default function ExploreDetailDeposit() {
  const navigation = useNavigation();
  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Open a term deposit"
          onPress={() => (navigation as any).navigate('FinancialProfileSimple', {})}
        />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🔒</Text>
        <Text style={textStyles.screenTitle}>Term Deposit</Text>
        <View style={[styles.rateBadge, { backgroundColor: colors.depositLight }]}>
          <Text style={[styles.rateText, { color: colors.deposit }]}>
            {RATES.deposit[3]}–{RATES.deposit[24]}% p.a. fixed
          </Text>
        </View>
      </View>

      {/* Rate table */}
      <Text style={styles.sectionTitle}>Current rates</Text>
      <View style={styles.rateTable}>
        <View style={[styles.rateRow, styles.rateHeader]}>
          <Text style={styles.rateHeaderText}>Term</Text>
          <Text style={styles.rateHeaderText}>Annual rate</Text>
        </View>
        {RATE_TABLE.map((months) => (
          <View key={months} style={styles.rateRow}>
            <Text style={styles.rateTerm}>
              {months < 12 ? `${months} months` : `${months / 12 === 1 ? '1 year' : `${months / 12} years`}`}
            </Text>
            <Text style={[styles.rateValue, { color: colors.deposit }]}>
              {RATES.deposit[months]}% p.a.
            </Text>
          </View>
        ))}
      </View>

      <Section title="What is it?">
        A term deposit locks your money for a fixed period at a guaranteed interest rate. At maturity,
        you receive your principal plus all accrued interest.
      </Section>
      <Section title="When should I use it?">
        • You have a lump sum and know you won't need it for a set period{'\n'}
        • You want a higher, guaranteed return than a savings account{'\n'}
        • Short to medium-term goals (3 months – 2 years)
      </Section>
      <Section title="What's the catch?">
        Your money is locked for the full term. Early withdrawal is not possible or incurs a penalty.
        The rate is higher precisely because you commit to the term.
      </Section>
      <FAQ q="What happens at maturity?" a="You choose to either withdraw the funds or auto-renew at the then-current rate." />
      <FAQ q="Is there a minimum deposit?" a="The minimum initial deposit is €100." />
      <FAQ q="Is my deposit guaranteed?" a="Yes, deposits are guaranteed by the Deposit Guarantee Scheme up to €100,000." />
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
  sectionTitle: {
    fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm,
  },
  rateTable: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    overflow: 'hidden', marginBottom: spacing.xl,
  },
  rateRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rateHeader: { backgroundColor: colors.backgroundAlt },
  rateHeaderText: { fontSize: fontSizes.xs, fontWeight: fontWeights.semibold, color: colors.textSecondary, textTransform: 'uppercase' },
  rateTerm: { fontSize: fontSizes.sm, color: colors.text },
  rateValue: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold },
});
