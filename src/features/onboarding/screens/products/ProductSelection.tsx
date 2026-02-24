import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, shadows, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { GoalType, ProductType } from '../../../../types/onboarding';
import WizardProgressBar from '../../components/WizardProgressBar';
import RecommendationBadge from '../../components/RecommendationBadge';
import SavingCapacityMeter from '../../components/SavingCapacityMeter';
import { useOnboardingStore } from '../../store/onboardingStore';
import {
  getProductRecommendations,
  ProductRecommendation,
} from '../../utils/productRecommendations';
import { RATES } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'ProductSelection'>;

const PRODUCT_META: Record<
  ProductType,
  {
    emoji: string;
    color: string;
    lightColor: string;
    rateLabel: string;
    nextScreen: keyof OnboardingStackParamList;
  }
> = {
  savings_account: {
    emoji: '💰',
    color: colors.savings,
    lightColor: colors.savingsLight,
    rateLabel: `${RATES.savings_account}% p.a.`,
    nextScreen: 'ProductConfig_Savings',
  },
  deposit: {
    emoji: '🔒',
    color: colors.deposit,
    lightColor: colors.depositLight,
    rateLabel: `${RATES.deposit[3]}–${RATES.deposit[24]}% p.a.`,
    nextScreen: 'ProductConfig_Deposit',
  },
  mutual_fund: {
    emoji: '📊',
    color: colors.fund,
    lightColor: colors.fundLight,
    rateLabel: `Past perf. up to ${RATES.mutual_fund.aggressive.best}%`,
    nextScreen: 'RiskProfileQuiz',
  },
};

const PRODUCT_NAMES: Record<ProductType, string> = {
  savings_account: 'Savings Account',
  deposit: 'Term Deposit',
  mutual_fund: 'Mutual Fund',
};

export default function ProductSelection() {
  const navigation = useNavigation<Nav>();
  const { goal } = useOnboardingStore();

  const goalType: GoalType = goal?.type ?? 'short_term';
  const recommendations = getProductRecommendations(goalType);

  const handleSelect = (rec: ProductRecommendation) => {
    const meta = PRODUCT_META[rec.productType];
    navigation.navigate(meta.nextScreen as any);
  };

  return (
    <ScreenLayout onBack={() => navigation.goBack()}>
      <WizardProgressBar current={4} total={5} label="Choose a product" />
      <Text style={textStyles.screenTitle}>Pick a product{'\n'}for your goal</Text>
      <Text style={styles.subtitle}>
        Recommendations are tailored to your goal. You can always choose differently.
      </Text>

      <SavingCapacityMeter />

      <View style={styles.cards}>
        {recommendations.map((rec) => {
          const meta = PRODUCT_META[rec.productType];
          return (
            <TouchableOpacity
              key={rec.productType}
              style={[
                styles.card,
                shadows.card,
                rec.isRecommended && { borderColor: meta.color, borderWidth: 2 },
              ]}
              activeOpacity={0.8}
              onPress={() => handleSelect(rec)}
            >
              {/* Header */}
              <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: meta.lightColor }]}>
                  <Text style={styles.emoji}>{meta.emoji}</Text>
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.productName}>{PRODUCT_NAMES[rec.productType]}</Text>
                  <Text style={[styles.rateLabel, { color: meta.color }]}>
                    {meta.rateLabel}
                  </Text>
                </View>
                {rec.isRecommended && (
                  <View style={[styles.starBadge, { backgroundColor: meta.lightColor }]}>
                    <Text style={[styles.starText, { color: meta.color }]}>★</Text>
                  </View>
                )}
              </View>

              {/* Description */}
              <Text style={styles.description}>{rec.description}</Text>

              {/* Badges */}
              <View style={styles.badges}>
                {rec.badges.slice(0, 3).map((badge) => (
                  <RecommendationBadge key={badge} badge={badge} compact />
                ))}
              </View>

              {/* CTA */}
              <View style={[styles.ctaRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.ctaText, { color: meta.color }]}>
                  Configure this product →
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.disclaimer}>
        * Interest rates and past performance shown are indicative. Actual rates may vary.
        Past fund performance does not guarantee future returns.
      </Text>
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
  cards: { gap: spacing.base },
  card: {
    backgroundColor: colors.backgroundCard,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  headerText: { flex: 1 },
  productName: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  rateLabel: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    marginTop: 1,
  },
  starBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starText: { fontSize: 16 },
  description: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: fontSizes.sm * 1.55,
    marginBottom: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.base,
  },
  ctaRow: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
  },
  ctaText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
  },
  disclaimer: {
    fontSize: fontSizes.xs,
    color: colors.textDisabled,
    lineHeight: fontSizes.xs * 1.5,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
});
