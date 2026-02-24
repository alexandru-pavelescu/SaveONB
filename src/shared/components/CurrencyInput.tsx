import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../../theme/colors';
import { radius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  currency?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  autoFocus?: boolean;
  maxValue?: number;
}

export default function CurrencyInput({
  label,
  value,
  onChange,
  currency = '€',
  placeholder = '0',
  hint,
  error,
  autoFocus,
  maxValue,
}: Props) {
  const [focused, setFocused] = useState(false);

  const displayValue = value > 0 ? String(value) : '';

  const handleChange = (text: string) => {
    const clean = text.replace(/[^0-9]/g, '');
    const num = parseInt(clean, 10);
    if (isNaN(num)) {
      onChange(0);
    } else if (maxValue !== undefined) {
      onChange(Math.min(num, maxValue));
    } else {
      onChange(num);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          !!error && styles.inputRowError,
        ]}
      >
        <Text style={styles.currency}>{currency}</Text>
        <TextInput
          style={styles.input}
          value={displayValue}
          onChangeText={handleChange}
          keyboardType="number-pad"
          placeholder={placeholder}
          placeholderTextColor={colors.textDisabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus={autoFocus}
          maxLength={8}
        />
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    height: 56,
    backgroundColor: colors.backgroundAlt,
  },
  inputRowFocused: {
    borderColor: colors.borderFocus,
    backgroundColor: colors.background,
  },
  inputRowError: {
    borderColor: colors.danger,
  },
  currency: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
    padding: 0,
  },
  hint: {
    marginTop: spacing.xs,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  error: {
    marginTop: spacing.xs,
    fontSize: fontSizes.xs,
    color: colors.danger,
  },
});
