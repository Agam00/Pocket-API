import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, View } from 'react-native';

import { radius, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

import type { IconName } from './Button';
import { Emoji, type EmojiName } from './Emoji';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string; // fill color when selected (e.g. a method color)
  emoji?: EmojiName;
  icon?: IconName;
  // choice (default): soft pill, solid primary when selected (Settings, filters…)
  // outline: white pill with a border, for actions like templates
  // filter: like choice, but selected = dark ink pill (History's All / Success / Errors)
  variant?: 'choice' | 'outline' | 'filter';
};

// A 48 px pill (from the design). Choice chips: beige when off, burnt orange when on.
export function Chip({
  label,
  selected,
  onPress,
  color,
  emoji,
  icon,
  variant = 'choice',
}: ChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const fill = color ?? (variant === 'filter' ? colors.onSurface : colors.primary);
  const fg = selected
    ? variant === 'filter'
      ? colors.background
      : colors.onPrimary
    : variant === 'outline'
      ? colors.onSurface
      : colors.onSurfaceVariant;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        variant === 'outline' ? styles.outline : styles.choice,
        selected && { backgroundColor: fill, borderColor: fill },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.inner}>
        {emoji && <Emoji name={emoji} size={18} />}
        {icon && <MaterialIcons name={icon} size={18} color={selected ? fg : colors.primary} />}
        <Text style={[styles.text, { color: selected && color ? '#FFFFFF' : fg }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  chip: {
    minHeight: TOUCH,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  choice: { backgroundColor: colors.surfaceContainer },
  outline: { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant },
  pressed: { opacity: 0.8 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { ...type.labelLg },
}));
