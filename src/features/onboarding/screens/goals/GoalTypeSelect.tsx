import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, shadows, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { GoalType } from '../../../../types/onboarding';
import WizardProgressBar from '../../components/WizardProgressBar';

type Nav = StackNavigationProp<OnboardingStackParamList, 'GoalTypeSelect'>;

interface GoalCard {
  type: GoalType;
  emoji: string;
  title: string;
  subtitle: string;
  horizon: string;
  example: string;
  nextScreen: keyof OnboardingStackParamList;
}

const GOAL_CARDS: GoalCard[] = [
  {
    type: 'emergency_fund',
    emoji: '🛡️',
    title: 'Emergency fund',
    subtitle: 'Safety net for unexpected events',
    horizon: 'Ongoing',
    example: 'Car breakdown, medical bills, job loss',
    nextScreen: 'GoalConfig_Emergency',
  },
  {
    type: 'short_term',
    emoji: '✈️',
    title: 'Short-term savings',
    subtitle: 'Save for something specific, soon',
    horizon: 'Up to 2 years',
    example: 'Holiday, new laptop, moving costs',
    nextScreen: 'GoalConfig_ShortTerm',
  },
  {
    type: 'medium_term',
    emoji: '🏠',
    title: 'Medium-term project',
    subtitle: 'Bigger goals that take time',
    horizon: '2–10 years',
    example: 'Home purchase, education, car',
    nextScreen: 'GoalConfig_MediumTerm',
  },
  {
    type: 'long_term',
    emoji: '📈',
    title: 'Long-term wealth',
    subtitle: 'Grow your money over time',
    horizon: '10+ years',
    example: 'Retirement top-up, financial independence',
    nextScreen: 'GoalConfig_LongTerm',
  },
];

export default function GoalTypeSelect() {
  const navigation = useNavigation<Nav>();

  return (
    <ScreenLayout onBack={() => navigation.goBack()}>
      <WizardProgressBar current={2} total={5} label="Set your goal" />
      <Text style={textStyles.screenTitle}>What are you{'\n'}saving for?</Text>
      <Text style={styles.subtitle}>Choose the goal that fits best. You can add more later.</Text>

      <View style={styles.cards}>
        {GOAL_CARDS.map((card) => (
          <TouchableOpacity
            key={card.type}
            style={[styles.card, shadows.card]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate(card.nextScreen as any)}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.emoji}>{card.emoji}</Text>
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
                <Text style={styles.cardExample}>{card.example}</Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <View style={styles.horizonBadge}>
                <Text style={styles.horizonText}>{card.horizon}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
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
  cards: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundCard,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.base,
  },
  emoji: {
    fontSize: 28,
    width: 40,
    textAlign: 'center',
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  cardExample: {
    fontSize: fontSizes.xs,
    color: colors.textDisabled,
    fontStyle: 'italic',
  },
  cardRight: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  horizonBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  horizonText: {
    fontSize: 10,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  arrow: {
    fontSize: fontSizes.base,
    color: colors.textDisabled,
  },
});
