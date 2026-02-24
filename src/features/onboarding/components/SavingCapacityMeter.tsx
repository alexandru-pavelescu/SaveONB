import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { fontSizes, fontWeights } from '../../../theme/typography';
import { radius, spacing } from '../../../theme/spacing';
import { formatCurrency } from '../utils/simulatorEngine';
import {
  selectMonthlyAllocated,
  selectRemainingCapacity,
  selectSavingCapacity,
  useOnboardingStore,
} from '../store/onboardingStore';

export default function SavingCapacityMeter() {
  const capacity = useOnboardingStore(selectSavingCapacity);
  const allocated = useOnboardingStore(selectMonthlyAllocated);
  const remaining = useOnboardingStore(selectRemainingCapacity);

  if (capacity <= 0) return null;

  const allocatedPct = Math.min((allocated / capacity) * 100, 100);
  const isOverAllocated = remaining < 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Monthly saving capacity</Text>
        <Text style={[styles.capacity, isOverAllocated && styles.danger]}>
          {formatCurrency(remaining)} left
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(allocatedPct, 100)}%`,
              backgroundColor: isOverAllocated ? colors.danger : colors.primary,
            },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Allocated {formatCurrency(allocated)}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.border }]} />
          <Text style={styles.legendText}>Capacity {formatCurrency(capacity)}</Text>
        </View>
      </View>
    </View>
  );
}

// Also export as a standalone hook for screens that need the values
export function useSavingCapacity() {
  return {
    capacity: useOnboardingStore(selectSavingCapacity),
    allocated: useOnboardingStore(selectMonthlyAllocated),
    remaining: useOnboardingStore(selectRemainingCapacity),
  };
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.md,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    fontWeight: fontWeights.medium,
  },
  capacity: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  danger: {
    color: colors.danger,
  },
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
});
