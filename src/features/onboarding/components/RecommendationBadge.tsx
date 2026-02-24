import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { fontSizes, fontWeights } from '../../../theme/typography';
import { radius, spacing } from '../../../theme/spacing';
import { BADGE_LABELS, RecommendationBadge as BadgeType } from '../utils/productRecommendations';

interface Props {
  badge: BadgeType;
  compact?: boolean;
}

const BADGE_STYLES: Record<BadgeType, { bg: string; text: string }> = {
  best_for_goal: { bg: colors.primary, text: colors.white },
  highest_yield: { bg: colors.fundLight, text: colors.warning },
  most_flexible: { bg: colors.savingsLight, text: colors.savings },
  guaranteed_rate: { bg: colors.depositLight, text: colors.deposit },
  lowest_risk: { bg: colors.successLight, text: colors.success },
};

export default function RecommendationBadge({ badge, compact = false }: Props) {
  const style = BADGE_STYLES[badge];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: style.bg },
        compact && styles.compact,
      ]}
    >
      <Text style={[styles.text, { color: style.text }, compact && styles.textCompact]}>
        {BADGE_LABELS[badge]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  compact: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  text: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  textCompact: {
    fontSize: 10,
  },
});
