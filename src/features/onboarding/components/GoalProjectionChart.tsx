import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '../../../theme/colors';
import { fontSizes, fontWeights } from '../../../theme/typography';
import { spacing } from '../../../theme/spacing';
import { formatCurrency, SimulationPoint } from '../utils/simulatorEngine';

interface Props {
  points: SimulationPoint[];
  color?: string;
  width?: number;
  height?: number;
  targetAmount?: number;
}

export default function GoalProjectionChart({
  points,
  color = colors.primary,
  width = 320,
  height = 140,
  targetAmount,
}: Props) {
  if (points.length < 2) return null;

  const maxValue = Math.max(...points.map((p) => p.value), targetAmount ?? 0);
  const minValue = 0;
  const padX = 4;
  const padY = 8;

  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const toX = (idx: number) => padX + (idx / (points.length - 1)) * chartW;
  const toY = (val: number) =>
    padY + chartH - ((val - minValue) / (maxValue - minValue || 1)) * chartH;

  // Build SVG path
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`)
    .join(' ');

  // Filled area path
  const areaD =
    pathD +
    ` L${toX(points.length - 1).toFixed(1)},${(padY + chartH).toFixed(1)}` +
    ` L${padX.toFixed(1)},${(padY + chartH).toFixed(1)} Z`;

  const finalValue = points[points.length - 1]?.value ?? 0;
  const gradientId = `grad-${color.replace('#', '')}`;

  return (
    <View>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {/* Area fill */}
        <Path d={areaD} fill={`url(#${gradientId})`} />
        {/* Line */}
        <Path d={pathD} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </Svg>

      <View style={styles.legend}>
        <Text style={styles.legendFinal}>
          Projected: <Text style={[styles.legendAmount, { color }]}>{formatCurrency(finalValue)}</Text>
        </Text>
        {targetAmount !== undefined && (
          <Text style={styles.legendTarget}>
            Goal: {formatCurrency(targetAmount)}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  legendFinal: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  legendAmount: {
    fontWeight: fontWeights.bold,
  },
  legendTarget: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
});
