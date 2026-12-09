import { Text, View } from 'react-native';

import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { formatDuration } from '@/utils/format';

export type Bar = {
  value: number | null; // null = no response: drawn as a short red stub
  color: string;
};

type BarChartProps = {
  bars: Bar[];
  average?: number; // drawn as a line across the chart
  accessibilityLabel: string; // a screen reader can't "see" bars: describe them in words
};

const CHART_HEIGHT = 120;

// A bar chart made of plain <View>s: one View per bar, its height = value / max.
// No chart library needed: for simple bars, flexbox IS the chart engine.
export function BarChart({ bars, average, accessibilityLabel }: BarChartProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const max = Math.max(...bars.map((bar) => bar.value ?? 0), 1); // ≥ 1: never divide by 0
  const heightOf = (value: number) => Math.max((value / max) * CHART_HEIGHT, 2); // tiny bars stay visible

  return (
    <View accessible accessibilityLabel={accessibilityLabel}>
      <View style={styles.axis}>
        <Text style={styles.axisLabel}>{formatDuration(max)}</Text>
      </View>
      <View style={styles.chart}>
        {bars.map((bar, i) => (
          <View
            key={i} // the index is fine here: bars are positions, they never move or reorder
            style={[
              styles.bar,
              bar.value === null
                ? { height: CHART_HEIGHT * 0.15, backgroundColor: colors.danger, opacity: 0.4 }
                : { height: heightOf(bar.value), backgroundColor: bar.color },
            ]}
          />
        ))}
        {average !== undefined && (
          <View pointerEvents="none" style={[styles.averageLine, { bottom: heightOf(average) }]} />
        )}
      </View>
      <View style={styles.axis}>
        <Text style={styles.axisLabel}>0</Text>
        {average !== undefined && (
          <Text style={styles.axisLabel}>— avg {formatDuration(average)}</Text>
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  chart: {
    height: CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end', // bars grow up from the bottom
    gap: 2,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  // flex: 1 → every bar gets the same width, whatever the number of bars.
  bar: { flex: 1, borderTopLeftRadius: radius.sm / 2, borderTopRightRadius: radius.sm / 2 },
  averageLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.text,
    opacity: 0.6,
  },
  axis: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  axisLabel: { color: colors.textMuted, fontSize: fontSize.sm },
}));
