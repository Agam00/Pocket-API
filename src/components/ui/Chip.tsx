import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme/tokens';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string; // fill color when selected
};

export function Chip({ label, selected, onPress, color = colors.primary }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected ? { backgroundColor: color, borderColor: color } : styles.unselected,
      ]}
    >
      <Text style={[styles.text, { color: selected ? colors.textOnPrimary : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  unselected: { backgroundColor: colors.background, borderColor: colors.border },
  text: { fontSize: fontSize.sm, fontWeight: '700' },
});
