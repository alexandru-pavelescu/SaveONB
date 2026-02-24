import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { RiskProfile } from '../../../../types/onboarding';
import { RATES } from '../../utils/simulatorEngine';
import { MOCK_FUNDS } from '../../utils/mockData';

const RISK_COLOR: Record<RiskProfile, string> = {
  conservative: colors.success,
  moderate: colors.primary,
  dynamic: colors.warning,
  aggressive: colors.danger,
};

export default function ExploreDetailFund() {
  const navigation = useNavigation();
  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Start investing"
          onPress={() => (navigation as any).navigate('RiskProfileQuiz')}
        />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>📊</Text>
        <Text style={textStyles.screenTitle}>Mutual Fund</Text>
        <View style={[styles.rateBadge, { backgroundColor: colors.fundLight }]}>
          <Text style={[styles.rateText, { color: colors.fund }]}>
            Past performance up to {RATES.mutual_fund.aggressive.best}% p.a.
          </Text>
        </View>
      </View>

      {/* Fund profiles */}
      <Text style={styles.sectionTitle}>Available funds</Text>
      <View style={styles.fundList}>
        {(Object.keys(MOCK_FUNDS) as RiskProfile[]).map((profile) => {
          const fund = MOCK_FUNDS[profile];
          const color = RISK_COLOR[profile];
          return (
            <View key={profile} style={[styles.fundRow, { borderLeftColor: color }]}>
              <View style={styles.fundInfo}>
                <Text style={styles.fundName}>{fund.name}</Text>
                <Text style={styles.fundCategory}>{fund.category}</Text>
              </View>
              <View style={styles.fundRates}>
                <Text style={[styles.fundRate, { color }]}>{fund.pastPerformance > 0 ? '+' : ''}{fund.pastPerformance}%</Text>
                <Text style={styles.fundRateLabel}>best case p.a.</Text>
              </View>
            </View>
          );
        })}
      </View>

      <Section title="What is it?">
        A mutual fund pools money from many investors to buy a diversified portfolio of assets —
        stocks, bonds, or a mix. A professional fund manager makes the investment decisions.
      </Section>
      <Section title="When should I use it?">
        • Long-term goals (5+ years){'\n'}
        • Building wealth over time{'\n'}
        • Retirement savings{'\n'}
        • When you want more growth potential than savings or deposits
      </Section>
      <Section title="What's the risk?">
        Unlike deposits, mutual fund returns are not guaranteed. Your investment can go up or down
        depending on market conditions. Historically, longer holding periods reduce the risk of loss.
      </Section>
      <Section title="How do I pick the right one?">
        We'll ask you 4 questions about your goals, timeline, and risk tolerance, then suggest the
        fund that matches your profile. You can always override the suggestion.
      </Section>
      <FAQ q="What is the minimum investment?" a="You can start with €50/month or a one-time investment." />
      <FAQ q="Can I withdraw my money any time?" a="Yes, mutual funds are not locked. You can redeem your investment at any time, but short-term redemptions may result in losses if markets are down." />
      <FAQ q="Are mutual fund investments guaranteed?" a="No. Mutual funds are not covered by the Deposit Guarantee Scheme. Past performance does not guarantee future returns." />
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
  fundList: { marginBottom: spacing.xl, gap: spacing.sm },
  fundRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderLeftWidth: 3, paddingLeft: spacing.sm,
    backgroundColor: colors.backgroundAlt, borderRadius: radius.sm, padding: spacing.sm,
  },
  fundInfo: { flex: 1 },
  fundName: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text },
  fundCategory: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: 1 },
  fundRates: { alignItems: 'flex-end' },
  fundRate: { fontSize: fontSizes.base, fontWeight: fontWeights.bold },
  fundRateLabel: { fontSize: fontSizes.xs, color: colors.textSecondary },
});
