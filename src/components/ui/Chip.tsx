import { Pressable, Text } from 'react-native';

import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string; // fill color when selected
};

export function Chip({ label, selected, onPress, color }: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const fill = color ?? colors.primary; // default: the theme's primary color
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected ? { backgroundColor: fill, borderColor: fill } : styles.unselected,
      ]}
    >
      <Text style={[styles.text, { color: selected ? colors.textOnPrimary : fill }]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  chip: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  unselected: { backgroundColor: colors.background, borderColor: colors.border },
  text: { fontSize: fontSize.sm, fontWeight: '700' },
}));
