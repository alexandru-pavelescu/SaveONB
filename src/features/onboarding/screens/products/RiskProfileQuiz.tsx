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
import { RiskProfile } from '../../../../types/onboarding';
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore } from '../../store/onboardingStore';

type Nav = StackNavigationProp<OnboardingStackParamList, 'RiskProfileQuiz'>;

interface Question {
  id: string;
  text: string;
  options: { label: string; value: number; description: string }[];
}

const QUESTIONS: Question[] = [
  {
    id: 'horizon',
    text: 'How long do you plan to keep this investment?',
    options: [
      { label: 'Less than 3 years', value: 0, description: 'Short horizon' },
      { label: '3–7 years', value: 1, description: 'Medium horizon' },
      { label: '7–15 years', value: 2, description: 'Long horizon' },
      { label: '15+ years', value: 3, description: 'Very long horizon' },
    ],
  },
  {
    id: 'reaction',
    text: 'Your investment drops 20% in 3 months. What do you do?',
    options: [
      { label: 'Sell immediately', value: 0, description: 'Protect what\'s left' },
      { label: 'Sell some of it', value: 1, description: 'Reduce exposure' },
      { label: 'Hold and wait', value: 2, description: 'Markets recover' },
      { label: 'Buy more', value: 3, description: 'It\'s an opportunity' },
    ],
  },
  {
    id: 'objective',
    text: 'What\'s your primary investment objective?',
    options: [
      { label: 'Preserve capital', value: 0, description: 'Safety first' },
      { label: 'Stable income', value: 1, description: 'Regular returns' },
      { label: 'Balanced growth', value: 2, description: 'Growth + safety' },
      { label: 'Maximum growth', value: 3, description: 'High potential' },
    ],
  },
  {
    id: 'income',
    text: 'How dependent are you on this money?',
    options: [
      { label: 'I\'ll need it within 2 years', value: 0, description: 'High dependency' },
      { label: 'I may need it in 2–5 years', value: 1, description: 'Moderate dependency' },
      { label: 'Not in the next 5 years', value: 2, description: 'Low dependency' },
      { label: 'This is entirely surplus money', value: 3, description: 'No dependency' },
    ],
  },
];

function scoreToProfile(score: number): RiskProfile {
  const pct = score / (QUESTIONS.length * 3);
  if (pct < 0.25) return 'conservative';
  if (pct < 0.5) return 'moderate';
  if (pct < 0.75) return 'dynamic';
  return 'aggressive';
}

export default function RiskProfileQuiz() {
  const navigation = useNavigation<Nav>();
  const setGoal = useOnboardingStore((s) => s.setGoal);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQ, setCurrentQ] = useState(0);

  const question = QUESTIONS[currentQ];
  const allAnswered = Object.keys(answers).length === QUESTIONS.length;
  const score = Object.values(answers).reduce((s, v) => s + v, 0);
  const suggestedProfile = scoreToProfile(score);

  const handleAnswer = (value: number) => {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ((q) => q + 1);
    }
  };

  const handleNext = () => {
    navigation.navigate('FundSuggestion', { riskProfile: suggestedProfile } as any);
  };

  return (
    <ScreenLayout
      onBack={() => {
        if (currentQ > 0) setCurrentQ((q) => q - 1);
        else navigation.goBack();
      }}
      footer={
        allAnswered ? (
          <Button label="See fund recommendation" onPress={handleNext} />
        ) : undefined
      }
    >
      <WizardProgressBar current={4} total={5} label={`Question ${currentQ + 1} of ${QUESTIONS.length}`} />

      <Text style={textStyles.screenTitle}>Risk{'\n'}profile</Text>
      <Text style={styles.subtitle}>
        4 quick questions to match you with the right fund.
      </Text>

      {/* Question dots */}
      <View style={styles.dots}>
        {QUESTIONS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === currentQ && styles.dotActive,
              i < currentQ && styles.dotDone,
              answers[QUESTIONS[i].id] !== undefined && i !== currentQ && styles.dotDone,
            ]}
          />
        ))}
      </View>

      {/* Current question */}
      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{question.text}</Text>
        <View style={styles.options}>
          {question.options.map((opt) => {
            const selected = answers[question.id] === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.option, selected && styles.optionSelected]}
                onPress={() => handleAnswer(opt.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                  {opt.label}
                </Text>
                <Text style={[styles.optionDesc, selected && styles.optionDescSelected]}>
                  {opt.description}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Live score indicator */}
      {allAnswered && (
        <View style={styles.resultPreview}>
          <Text style={styles.resultLabel}>Your risk profile</Text>
          <Text style={styles.resultProfile}>{PROFILE_LABELS[suggestedProfile]}</Text>
          <Text style={styles.resultDesc}>{PROFILE_DESCRIPTIONS[suggestedProfile]}</Text>
        </View>
      )}
    </ScreenLayout>
  );
}

const PROFILE_LABELS: Record<RiskProfile, string> = {
  conservative: '🔵 Conservative',
  moderate: '🟢 Moderate',
  dynamic: '🟡 Dynamic',
  aggressive: '🔴 Aggressive',
};

const PROFILE_DESCRIPTIONS: Record<RiskProfile, string> = {
  conservative: 'Capital preservation is your priority. Low volatility, modest returns.',
  moderate: 'Balanced approach. Some growth potential with managed risk.',
  dynamic: 'Growth-oriented. Comfortable with market fluctuations for better returns.',
  aggressive: 'Maximum growth. Comfortable with high volatility and potential losses.',
};

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  dots: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  dot: {
    flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.primary },
  dotDone: { backgroundColor: colors.success },
  questionCard: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg,
    padding: spacing.base, marginBottom: spacing.base,
  },
  questionText: {
    fontSize: fontSizes.md, fontWeight: fontWeights.semibold,
    color: colors.text, marginBottom: spacing.base, lineHeight: fontSizes.md * 1.4,
  },
  options: { gap: spacing.sm },
  option: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.base, backgroundColor: colors.background,
  },
  optionSelected: {
    borderColor: colors.primary, backgroundColor: colors.primaryLight,
  },
  optionLabel: { fontSize: fontSizes.base, fontWeight: fontWeights.medium, color: colors.text },
  optionLabelSelected: { color: colors.primary },
  optionDesc: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: 2 },
  optionDescSelected: { color: colors.primary },
  resultPreview: {
    backgroundColor: colors.fundLight, borderRadius: radius.lg, padding: spacing.base,
  },
  resultLabel: { fontSize: fontSizes.sm, color: colors.warning, marginBottom: spacing.xs },
  resultProfile: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.xs },
  resultDesc: { fontSize: fontSizes.sm, color: colors.textSecondary },
});
