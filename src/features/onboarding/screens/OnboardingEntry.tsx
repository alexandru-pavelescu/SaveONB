import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OnboardingStackParamList } from '../../../navigation/OnboardingNavigator';
import { colors } from '../../../theme/colors';
import { radius, shadows, spacing } from '../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../theme/typography';
import { useOnboardingStore } from '../store/onboardingStore';

type Nav = StackNavigationProp<OnboardingStackParamList, 'OnboardingEntry'>;

const PATH_CARDS = [
  {
    id: 'autonomous' as const,
    emoji: '🎯',
    title: 'I know what I want',
    description:
      'Set a goal, pick a product, and get started. Full control, your way.',
    features: ['Set a savings goal', 'Open a savings account', 'Open a deposit', 'Invest in a fund'],
    cta: 'Get started →',
    bg: colors.primary,
    textColor: colors.white,
  },
  {
    id: 'exploratory' as const,
    emoji: '🧭',
    title: 'Help me understand',
    description:
      'Not sure where to start? We\'ll walk you through what\'s possible and tailor a plan for you.',
    features: ['Learn about each product', 'Explore with a simulator', 'Discover what fits you'],
    cta: 'Explore options →',
    bg: colors.backgroundAlt,
    textColor: colors.text,
  },
];

export default function OnboardingEntry() {
  const navigation = useNavigation<Nav>();
  const setPath = useOnboardingStore((s) => s.setPath);
  const insets = useSafeAreaInsets();

  const handleSelect = (path: 'autonomous' | 'exploratory') => {
    setPath(path);
    if (path === 'exploratory') {
      navigation.navigate('ExploreHome');
    } else {
      navigation.navigate('FinancialProfileSimple', {});
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Plan your{'\n'}financial future</Text>
        <Text style={styles.subtitle}>
          Build a savings and investment plan that fits your life.
        </Text>
      </View>

      <View style={styles.cards}>
        {PATH_CARDS.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.card, { backgroundColor: card.bg }, shadows.card]}
            activeOpacity={0.85}
            onPress={() => handleSelect(card.id)}
          >
            <Text style={styles.emoji}>{card.emoji}</Text>
            <Text style={[styles.cardTitle, { color: card.textColor }]}>{card.title}</Text>
            <Text
              style={[
                styles.cardDescription,
                { color: card.id === 'autonomous' ? 'rgba(255,255,255,0.85)' : colors.textSecondary },
              ]}
            >
              {card.description}
            </Text>
            <View style={styles.featureList}>
              {card.features.map((f) => (
                <View key={f} style={styles.featureRow}>
                  <Text
                    style={[
                      styles.featureDot,
                      { color: card.id === 'autonomous' ? 'rgba(255,255,255,0.7)' : colors.primary },
                    ]}
                  >
                    ✓
                  </Text>
                  <Text
                    style={[
                      styles.featureText,
                      {
                        color:
                          card.id === 'autonomous' ? 'rgba(255,255,255,0.85)' : colors.textSecondary,
                      },
                    ]}
                  >
                    {f}
                  </Text>
                </View>
              ))}
            </View>
            <Text
              style={[
                styles.cta,
                {
                  color:
                    card.id === 'autonomous' ? colors.white : colors.primary,
                },
              ]}
            >
              {card.cta}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.skipLink}
        onPress={() => navigation.navigate('ExploreSimulator')}
      >
        <Text style={styles.skipText}>Just show me the numbers →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.xxxl,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
  },
  cards: {
    gap: spacing.base,
    flex: 1,
  },
  card: {
    flex: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  emoji: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  cardTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.sm,
  },
  cardDescription: {
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * 1.55,
    marginBottom: spacing.base,
  },
  featureList: {
    gap: spacing.xs,
    flex: 1,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  featureDot: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    width: 16,
  },
  featureText: {
    fontSize: fontSizes.sm,
  },
  cta: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    marginTop: spacing.base,
  },
  skipLink: {
    alignItems: 'center',
    paddingVertical: spacing.base,
  },
  skipText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
