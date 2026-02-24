import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, shadows, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { RATES, simulateSavingsAccount, simulateDeposit, simulateMutualFund, formatCurrency } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ExploreHome'>;

const PRODUCT_CARDS = [
  {
    id: 'savings_account' as const,
    emoji: '💰',
    color: colors.savings,
    lightColor: colors.savingsLight,
    title: 'Savings Account',
    subtitle: `${RATES.savings_account}% interest p.a.`,
    pitch: 'Flexible, anytime access. Your safety net earns interest.',
    highlights: ['No lock-in period', 'Access funds any time', 'Guaranteed rate', 'Start with any amount'],
    screen: 'ExploreDetail_Savings' as keyof OnboardingStackParamList,
  },
  {
    id: 'deposit' as const,
    emoji: '🔒',
    color: colors.deposit,
    lightColor: colors.depositLight,
    title: 'Term Deposit',
    subtitle: `${RATES.deposit[3]}–${RATES.deposit[24]}% p.a.`,
    pitch: 'Lock in a higher rate. Best when you know your timeline.',
    highlights: ['Fixed guaranteed rate', 'Earn more than savings', 'Terms: 3–24 months', 'IBAN transfer at maturity'],
    screen: 'ExploreDetail_Deposit' as keyof OnboardingStackParamList,
  },
  {
    id: 'mutual_fund' as const,
    emoji: '📊',
    color: colors.fund,
    lightColor: colors.fundLight,
    title: 'Mutual Fund',
    subtitle: `Past performance up to ${RATES.mutual_fund.aggressive.best}%`,
    pitch: 'Grow your wealth over time. Diversified investment, managed for you.',
    highlights: ['Diversified portfolio', 'Professional management', 'Start with €50/month', 'Match your risk profile'],
    screen: 'ExploreDetail_Fund' as keyof OnboardingStackParamList,
  },
];

// Mini simulator values
const DEFAULT_AMOUNT = 200;
const DEFAULT_MONTHS = 24;

export default function ExploreHome() {
  const navigation = useNavigation<Nav>();
  const [simAmount] = useState(DEFAULT_AMOUNT);

  // Quick simulation for mini-simulator
  const savingsSim = simulateSavingsAccount(simAmount, DEFAULT_MONTHS);
  const depositSim = simulateDeposit(simAmount * DEFAULT_MONTHS, DEFAULT_MONTHS);
  const fundSim = simulateMutualFund(simAmount, DEFAULT_MONTHS, 'moderate');

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerButtons}>
          <Button
            label="Take the discovery quiz →"
            variant="secondary"
            onPress={() => navigation.navigate('ExploreQuiz')}
          />
          <Button
            label="I'm ready to set up a goal"
            onPress={() => navigation.navigate('FinancialProfileSimple', {})}
          />
        </View>
      }
    >
      <Text style={textStyles.screenTitle}>Explore what's{'\n'}possible</Text>
      <Text style={styles.subtitle}>
        Learn about each product, run the numbers, and find what fits your situation.
      </Text>

      {/* Product education cards */}
      <View style={styles.cards}>
        {PRODUCT_CARDS.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.card, shadows.card]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate(card.screen as any)}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: card.lightColor }]}>
                <Text style={styles.cardEmoji}>{card.emoji}</Text>
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={[styles.cardSubtitle, { color: card.color }]}>{card.subtitle}</Text>
              </View>
              <Text style={styles.arrowText}>→</Text>
            </View>
            <Text style={styles.cardPitch}>{card.pitch}</Text>
            <View style={styles.highlightList}>
              {card.highlights.map((h) => (
                <View key={h} style={styles.highlightItem}>
                  <Text style={[styles.highlightDot, { color: card.color }]}>·</Text>
                  <Text style={styles.highlightText}>{h}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mini simulator */}
      <TouchableOpacity
        style={styles.miniSim}
        onPress={() => navigation.navigate('ExploreSimulator')}
        activeOpacity={0.85}
      >
        <View style={styles.miniSimHeader}>
          <Text style={styles.miniSimTitle}>💡 If you saved {formatCurrency(simAmount)}/month for 2 years...</Text>
          <Text style={styles.miniSimExpand}>Full simulator →</Text>
        </View>
        <View style={styles.miniSimResults}>
          <MiniResult label="Savings" value={formatCurrency(savingsSim.projectedValue)} color={colors.savings} />
          <MiniResult label="Deposit" value={formatCurrency(depositSim.projectedValue)} color={colors.deposit} note="lump sum" />
          <MiniResult label="Fund" value={formatCurrency(fundSim.projectedValue)} color={colors.fund} note="mid est." />
        </View>
      </TouchableOpacity>
    </ScreenLayout>
  );
}

function MiniResult({ label, value, color, note }: { label: string; value: string; color: string; note?: string }) {
  return (
    <View style={miniStyles.item}>
      <Text style={[miniStyles.label, { color }]}>{label}</Text>
      <Text style={miniStyles.value}>{value}</Text>
      {note && <Text style={miniStyles.note}>{note}</Text>}
    </View>
  );
}

const miniStyles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center' },
  label: { fontSize: fontSizes.xs, fontWeight: fontWeights.semibold, marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.text },
  note: { fontSize: 9, color: colors.textSecondary, marginTop: 1 },
});

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  cards: { gap: spacing.base, marginBottom: spacing.base },
  card: {
    backgroundColor: colors.backgroundCard, borderRadius: radius.lg,
    padding: spacing.base, borderWidth: 1, borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  cardIcon: {
    width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
  },
  cardEmoji: { fontSize: 22 },
  cardHeaderText: { flex: 1 },
  cardTitle: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text },
  cardSubtitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, marginTop: 1 },
  arrowText: { fontSize: fontSizes.base, color: colors.textDisabled },
  cardPitch: {
    fontSize: fontSizes.sm, color: colors.textSecondary,
    lineHeight: fontSizes.sm * 1.5, marginBottom: spacing.sm,
  },
  highlightList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  highlightItem: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  highlightDot: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold },
  highlightText: { fontSize: fontSizes.xs, color: colors.textSecondary },
  miniSim: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.base,
  },
  miniSimHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.base },
  miniSimTitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, flex: 1 },
  miniSimExpand: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: fontWeights.medium },
  miniSimResults: { flexDirection: 'row' },
  footerButtons: { gap: spacing.sm },
});
