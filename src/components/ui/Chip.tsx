import { Pressable, Text, View } from 'react-native';

import { fontSize, fonts, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

import { Emoji, type EmojiName } from './Emoji';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string; // fill color when selected
  emoji?: EmojiName; // a small 3D emoji before the label
};

// A small chunky pill. Selected: solid color with a darker edge. Unselected: a white pill.
// A custom `color` (e.g. a method color) has no matching "edge" color, so the edge is the same
// color darkened by a translucent black border: it works for ANY color.
const CHIP_EDGE = 3;

export function Chip({ label, selected, onPress, color, emoji }: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const fill = color ?? colors.primary; // default: the theme's primary color
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected ? { backgroundColor: fill, borderColor: 'rgba(0,0,0,0.18)' } : styles.unselected,
        pressed ? styles.pressed : styles.raised,
      ]}
    >
      <View style={styles.inner}>
        {emoji && <Emoji name={emoji} size={18} />}
        <Text style={[styles.text, { color: selected ? colors.textOnPrimary : colors.text }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  chip: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  unselected: { backgroundColor: colors.card, borderColor: colors.borderStrong },
  raised: { borderBottomWidth: CHIP_EDGE },
  pressed: { borderBottomWidth: 1.5, marginTop: CHIP_EDGE - 1.5 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontSize: fontSize.sm, fontFamily: fonts.bold },
}));
