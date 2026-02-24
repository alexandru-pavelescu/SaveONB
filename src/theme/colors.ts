// Swap these tokens with your existing design system values.

export const colors = {
  // ─── Brand ─────────────────────────────────────────────────────────────────
  primary: '#1A56F0',
  primaryLight: '#EEF2FF',
  primaryDark: '#1240C4',

  // ─── Semantic ──────────────────────────────────────────────────────────────
  success: '#16A34A',
  successLight: '#F0FDF4',
  warning: '#D97706',
  warningLight: '#FFFBEB',
  danger: '#DC2626',
  dangerLight: '#FEF2F2',

  // ─── Product Accent Colors ─────────────────────────────────────────────────
  savings: '#0EA5E9',
  savingsLight: '#F0F9FF',
  deposit: '#8B5CF6',
  depositLight: '#F5F3FF',
  fund: '#F59E0B',
  fundLight: '#FFFBEB',

  // ─── Text ──────────────────────────────────────────────────────────────────
  text: '#111827',
  textSecondary: '#6B7280',
  textDisabled: '#9CA3AF',
  textInverse: '#FFFFFF',

  // ─── Borders & Surfaces ────────────────────────────────────────────────────
  border: '#E5E7EB',
  borderFocus: '#1A56F0',
  background: '#FFFFFF',
  backgroundAlt: '#F9FAFB',
  backgroundCard: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.4)',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorKey = keyof typeof colors;
