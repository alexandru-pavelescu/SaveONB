import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { textStyles } from '../../theme/typography';
import { Text } from 'react-native';

interface Props {
  children: React.ReactNode;
  scrollable?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  footer?: React.ReactNode;
  backgroundColor?: string;
}

export default function ScreenLayout({
  children,
  scrollable = true,
  onBack,
  rightAction,
  footer,
  backgroundColor = colors.background,
}: Props) {
  const insets = useSafeAreaInsets();

  const content = scrollable ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.staticContent}>{children}</View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Top Bar */}
      {(onBack || rightAction) && (
        <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backButton} hitSlop={8}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.backButton} />
          )}
          {rightAction ?? <View style={styles.backButton} />}
        </View>
      )}

      {!onBack && !rightAction && (
        <View style={{ height: insets.top }} />
      )}

      {content}

      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.base }]}>
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 22,
    color: colors.text,
  },
  scrollContent: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.xxxl,
  },
  staticContent: {
    flex: 1,
    paddingHorizontal: spacing.screen,
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
