import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OnboardingStackParamList } from '../../../../navigation/OnboardingNavigator';
import Button from '../../../../shared/components/Button';
import ScreenLayout from '../../../../shared/components/ScreenLayout';
import { colors } from '../../../../theme/colors';
import { radius, spacing } from '../../../../theme/spacing';
import { fontSizes, fontWeights, textStyles } from '../../../../theme/typography';
import { FundInfo, RiskProfile } from '../../../../types/onboarding';
import WizardProgressBar from '../../components/WizardProgressBar';
import { useOnboardingStore } from '../../store/onboardingStore';
import { MOCK_FUNDS } from '../../utils/mockData';
import { RATES } from '../../utils/simulatorEngine';

type Nav = StackNavigationProp<OnboardingStackParamList, 'FundSuggestion'>;

const RISK_PROFILES: RiskProfile[] = ['conservative', 'moderate', 'dynamic', 'aggressive'];

const RISK_COLOR: Record<RiskProfile, string> = {
  conservative: colors.success,
  moderate: colors.primary,
  dynamic: colors.warning,
  aggressive: colors.danger,
};

export default function FundSuggestion() {
  const navigation = useNavigation<Nav>();
  // riskProfile may come from RiskProfileQuiz or default to moderate
  const route = useRoute<RouteProp<{ FundSuggestion: { riskProfile?: RiskProfile } }, 'FundSuggestion'>>();
  const suggestedProfile = route.params?.riskProfile ?? 'moderate';

  const [selectedProfile, setSelectedProfile] = useState<RiskProfile>(suggestedProfile);
  const fund = MOCK_FUNDS[selectedProfile];
  const rates = RATES.mutual_fund[selectedProfile];

  const handleSelect = () => {
    navigation.navigate('ProductConfig_MutualFund', { fundId: fund.id, riskProfile: selectedProfile } as any);
  };

  return (
    <ScreenLayout
      onBack={() => navigation.goBack()}
      footer={<Button label={`Invest in ${fund.name}`} onPress={handleSelect} />}
    >
      <WizardProgressBar current={4} total={5} label="Fund selection" />
      <Text style={textStyles.screenTitle}>Recommended{'\n'}fund</Text>

      {/* Risk profile selector */}
      <View style={styles.profileSelector}>
        {RISK_PROFILES.map((p) => {
          const isSelected = selectedProfile === p;
          const color = RISK_COLOR[p];
          return (
            <TouchableOpacity
              key={p}
              style={[styles.profileChip, isSelected && { backgroundColor: color, borderColor: color }]}
              onPress={() => setSelectedProfile(p)}
              activeOpacity={0.8}
            >
              <Text style={[styles.profileChipText, isSelected && { color: colors.white }]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
              {p === suggestedProfile && (
                <Text style={[styles.suggestedMark, isSelected && { color: 'rgba(255,255,255,0.8)' }]}>★</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Fund card */}
      <FundCard fund={fund} />

      {/* Rate range */}
      <View style={[styles.rateCard, { backgroundColor: RISK_COLOR[selectedProfile] + '18' }]}>
        <View style={styles.rateRow}>
          <RateItem label="Best case" value={`+${rates.best}% p.a.`} color={colors.success} />
          <RateItem label="Mid estimate" value={`+${rates.mid}% p.a.`} color={RISK_COLOR[selectedProfile]} />
          <RateItem label="Worst case" value={`${rates.worst}% p.a.`} color={colors.danger} />
        </View>
        <Text style={styles.rateDisclaimer}>
          Past performance over {fund.pastPerformanceYears} years. Not a guarantee of future returns.
        </Text>
      </View>

      {/* Fund details */}
      <View style={styles.detailSection}>
        <DetailRow label="Category" value={fund.category} />
        <DetailRow label="Risk level" value={fund.riskLabel} />
        <DetailRow label="Past performance" value={`Up to ${fund.pastPerformance}% p.a.`} />
      </View>
    </ScreenLayout>
  );
}

function FundCard({ fund }: { fund: FundInfo }) {
  const color = RISK_COLOR[fund.riskProfile];
  return (
    <View style={[fundCardStyles.card, { borderColor: color }]}>
      <View style={fundCardStyles.header}>
        <View style={[fundCardStyles.icon, { backgroundColor: color + '20' }]}>
          <Text style={fundCardStyles.iconEmoji}>📊</Text>
        </View>
        <View style={fundCardStyles.headerText}>
          <Text style={fundCardStyles.name}>{fund.name}</Text>
          <Text style={[fundCardStyles.risk, { color }]}>{fund.riskLabel}</Text>
        </View>
      </View>
      <Text style={fundCardStyles.description}>{fund.description}</Text>
    </View>
  );
}

function RateItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={rateStyles.item}>
      <Text style={rateStyles.label}>{label}</Text>
      <Text style={[rateStyles.value, { color }]}>{value}</Text>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  );
}

const fundCardStyles = StyleSheet.create({
  card: {
    borderWidth: 2, borderRadius: radius.lg, padding: spacing.base, marginBottom: spacing.base,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  icon: {
    width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
  },
  iconEmoji: { fontSize: 22 },
  headerText: { flex: 1 },
  name: { fontSize: fontSizes.base, fontWeight: fontWeights.semibold, color: colors.text },
  risk: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, marginTop: 2 },
  description: { fontSize: fontSizes.sm, color: colors.textSecondary, lineHeight: fontSizes.sm * 1.55 },
});

const rateStyles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center' },
  label: { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: spacing.xs },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold },
});

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  label: { fontSize: fontSizes.sm, color: colors.textSecondary },
  value: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
});

const styles = StyleSheet.create({
  profileSelector: {
    flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl, flexWrap: 'wrap',
  },
  profileChip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.full,
    paddingHorizontal: spacing.base, paddingVertical: spacing.sm,
  },
  profileChipText: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.text },
  suggestedMark: { fontSize: 10, color: colors.warning },
  rateCard: {
    borderRadius: radius.md, padding: spacing.base, marginBottom: spacing.base,
  },
  rateRow: { flexDirection: 'row', marginBottom: spacing.sm },
  rateDisclaimer: {
    fontSize: fontSizes.xs, color: colors.textSecondary, textAlign: 'center', fontStyle: 'italic',
  },
  detailSection: {
    marginTop: spacing.base, borderTopWidth: 1, borderTopColor: colors.border,
  },
});
