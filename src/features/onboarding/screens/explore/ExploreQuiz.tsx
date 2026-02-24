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

type Nav = StackNavigationProp<OnboardingStackParamList, 'ExploreQuiz'>;

interface DiscoveryQuestion {
  id: string;
  text: string;
  subtext?: string;
  options: { label: string; emoji: string; value: string }[];
}

const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'ambition',
    text: "What's driving you to save?",
    options: [
      { label: 'I want a safety net', emoji: '🛡️', value: 'safety' },
      { label: "I'm saving for something specific", emoji: '🎯', value: 'goal' },
      { label: 'I want to grow my wealth', emoji: '📈', value: 'grow' },
      { label: 'I just feel like I should save more', emoji: '💭', value: 'habit' },
    ],
  },
  {
    id: 'timeline',
    text: 'When might you need this money?',
    options: [
      { label: 'Within a year', emoji: '⚡', value: 'short' },
      { label: 'In 1–5 years', emoji: '🗓️', value: 'medium' },
      { label: 'In 5–10 years', emoji: '🏔️', value: 'long' },
      { label: "I'm not sure / it's a backup", emoji: '🤷', value: 'flexible' },
    ],
  },
  {
    id: 'risk',
    text: 'How do you feel about risk?',
    subtext: 'Higher potential returns usually come with higher risk',
    options: [
      { label: 'I want guaranteed returns', emoji: '🔐', value: 'no_risk' },
      { label: 'A little risk is fine', emoji: '⚖️', value: 'low_risk' },
      { label: 'I can handle some ups and downs', emoji: '📊', value: 'medium_risk' },
      { label: "I'm in it for maximum growth", emoji: '🚀', value: 'high_risk' },
    ],
  },
  {
    id: 'amount',
    text: 'How much can you put away each month?',
    options: [
      { label: 'Less than €50', emoji: '🪙', value: 'tiny' },
      { label: '€50–€200', emoji: '💵', value: 'small' },
      { label: '€200–€500', emoji: '💳', value: 'medium' },
      { label: 'More than €500', emoji: '💰', value: 'large' },
    ],
  },
];

interface Suggestion {
  emoji: string;
  title: string;
  description: string;
  products: string[];
  nextScreen: keyof OnboardingStackParamList;
}

function derivesuggestion(answers: Record<string, string>): Suggestion {
  const { ambition, timeline, risk, amount } = answers;

  if (ambition === 'safety' || timeline === 'flexible') {
    return {
      emoji: '🛡️',
      title: 'Savings Account',
      description: 'For a safety net, you need instant access and no risk. A savings account at 3.5% p.a. is the right tool.',
      products: ['Savings Account'],
      nextScreen: 'GoalConfig_Emergency',
    };
  }
  if (timeline === 'short' || risk === 'no_risk') {
    return {
      emoji: '🔒',
      title: 'Term Deposit',
      description: 'You have a defined timeline and want certainty. A deposit locks in a fixed rate and delivers exactly what you expect.',
      products: ['Term Deposit', 'Savings Account'],
      nextScreen: 'GoalConfig_ShortTerm',
    };
  }
  if (timeline === 'long' || risk === 'medium_risk' || risk === 'high_risk') {
    return {
      emoji: '📊',
      title: 'Mutual Fund',
      description: 'With a longer horizon and appetite for growth, a mutual fund is likely to outperform other products over time.',
      products: ['Mutual Fund', 'Savings Account'],
      nextScreen: 'GoalConfig_LongTerm',
    };
  }
  return {
    emoji: '⚖️',
    title: 'Deposit + Fund mix',
    description: 'Your profile suggests a balanced approach: a deposit for the near-term portion and a fund for long-term growth.',
    products: ['Term Deposit', 'Mutual Fund'],
    nextScreen: 'GoalTypeSelect',
  };
}

export default function ExploreQuiz() {
  const navigation = useNavigation<Nav>();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const question = DISCOVERY_QUESTIONS[currentQ];
  const isComplete = Object.keys(answers).length === DISCOVERY_QUESTIONS.length;
  const suggestion = isComplete ? derivesuggestion(answers) : null;

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);
    if (currentQ < DISCOVERY_QUESTIONS.length - 1) {
      setCurrentQ((q) => q + 1);
    } else {
      setShowResult(true);
    }
  };

  if (showResult && suggestion) {
    return (
      <ScreenLayout
        onBack={() => { setShowResult(false); setCurrentQ(DISCOVERY_QUESTIONS.length - 1); }}
        footer={
          <View style={styles.footerButtons}>
            <Button
              label="Start with this approach"
              onPress={() => navigation.navigate(suggestion.nextScreen as any)}
            />
            <Button
              label="See all products"
              variant="ghost"
              onPress={() => navigation.navigate('ExploreHome')}
            />
          </View>
        }
      >
        <Text style={textStyles.screenTitle}>We suggest…</Text>

        <View style={styles.resultCard}>
          <Text style={styles.resultEmoji}>{suggestion.emoji}</Text>
          <Text style={styles.resultTitle}>{suggestion.title}</Text>
          <Text style={styles.resultDescription}>{suggestion.description}</Text>

          <View style={styles.productTags}>
            {suggestion.products.map((p) => (
              <View key={p} style={styles.productTag}>
                <Text style={styles.productTagText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.answerSummary}>
          <Text style={styles.answerSummaryTitle}>Based on your answers</Text>
          {DISCOVERY_QUESTIONS.map((q) => (
            <View key={q.id} style={styles.answerRow}>
              <Text style={styles.answerQuestion}>{q.text}</Text>
              <Text style={styles.answerValue}>
                {q.options.find((o) => o.value === answers[q.id])?.label ?? '—'}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.retakeLink} onPress={() => { setAnswers({}); setCurrentQ(0); setShowResult(false); }}>
          <Text style={styles.retakeLinkText}>Retake quiz</Text>
        </TouchableOpacity>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout
      onBack={() => {
        if (currentQ > 0) setCurrentQ((q) => q - 1);
        else navigation.goBack();
      }}
    >
      <Text style={textStyles.screenTitle}>Discover what{'\n'}fits you</Text>
      <Text style={styles.subtitle}>4 quick questions.</Text>

      {/* Progress dots */}
      <View style={styles.dots}>
        {DISCOVERY_QUESTIONS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === currentQ && styles.dotActive,
              answers[DISCOVERY_QUESTIONS[i].id] && i !== currentQ && styles.dotDone,
            ]}
          />
        ))}
      </View>

      <View style={styles.questionSection}>
        <Text style={styles.questionText}>{question.text}</Text>
        {question.subtext && <Text style={styles.questionSubtext}>{question.subtext}</Text>}
      </View>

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
              <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.skipQuiz}
        onPress={() => navigation.navigate('FinancialProfileSimple', {})}
      >
        <Text style={styles.skipQuizText}>Skip quiz — set up a goal directly →</Text>
      </TouchableOpacity>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: { ...textStyles.body, color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl },
  dots: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary },
  dotDone: { backgroundColor: colors.success },
  questionSection: { marginBottom: spacing.xl },
  questionText: { fontSize: fontSizes.lg, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.sm, lineHeight: fontSizes.lg * 1.35 },
  questionSubtext: { fontSize: fontSizes.sm, color: colors.textSecondary },
  options: { gap: spacing.sm },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.base,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg,
    padding: spacing.base, backgroundColor: colors.backgroundAlt,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionEmoji: { fontSize: 22, width: 32, textAlign: 'center' },
  optionLabel: { fontSize: fontSizes.base, fontWeight: fontWeights.medium, color: colors.text, flex: 1 },
  optionLabelSelected: { color: colors.primary },
  skipQuiz: { alignItems: 'center', paddingVertical: spacing.xl },
  skipQuizText: { fontSize: fontSizes.sm, color: colors.textSecondary, textDecorationLine: 'underline' },

  // Result styles
  resultCard: {
    backgroundColor: colors.primaryLight, borderRadius: radius.xl,
    padding: spacing.xl, alignItems: 'center', marginBottom: spacing.xl,
  },
  resultEmoji: { fontSize: 52, marginBottom: spacing.base },
  resultTitle: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.sm, textAlign: 'center' },
  resultDescription: { fontSize: fontSizes.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSizes.sm * 1.6, marginBottom: spacing.base },
  productTags: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', justifyContent: 'center' },
  productTag: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.base, paddingVertical: spacing.xs,
  },
  productTagText: { fontSize: fontSizes.xs, color: colors.white, fontWeight: fontWeights.semibold },
  answerSummary: {
    backgroundColor: colors.backgroundAlt, borderRadius: radius.lg, padding: spacing.base,
  },
  answerSummaryTitle: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold, color: colors.text, marginBottom: spacing.base },
  answerRow: { marginBottom: spacing.sm },
  answerQuestion: { fontSize: fontSizes.xs, color: colors.textSecondary },
  answerValue: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text, marginTop: 2 },
  retakeLink: { alignItems: 'center', paddingVertical: spacing.base },
  retakeLinkText: { fontSize: fontSizes.sm, color: colors.textSecondary, textDecorationLine: 'underline' },
  footerButtons: { gap: spacing.sm },
});
