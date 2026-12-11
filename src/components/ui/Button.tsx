import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

import { Emoji, type EmojiName } from './Emoji';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type ButtonProps = {
  title: string;
  onPress: () => void;
  // primary: solid burnt orange · secondary: light pill with a border · danger: red tint
  // tonal: teal tint (the design's secondary container)
  // quietDanger: soft beige pill with red text ("Clear all")
  variant?: 'primary' | 'secondary' | 'danger' | 'quietDanger' | 'tonal' | 'success';
  disabled?: boolean;
  accessibilityLabel?: string;
  icon?: IconName; // a Material icon before the title (the design's style)
  emoji?: EmojiName; // or a 3D emoji
  fullWidth?: boolean;
};

// A flat pill button (Material 3 style, from the Stitch design): 48 px tall, fully rounded.
// Pressed = slightly darker (opacity), disabled = greyed out with a border.
export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
  icon,
  emoji,
  fullWidth = false,
}: ButtonProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const fg = disabled
    ? colors.onSurfaceVariant
    : {
        primary: colors.onPrimary,
        secondary: colors.onSurface,
        danger: colors.onErrorContainer,
        quietDanger: colors.error,
        tonal: colors.onSecondaryContainer,
        success: colors.onSecondary,
      }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        disabled ? styles.disabled : styles[variant],
        fullWidth && styles.fullWidth,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={styles.inner}>
        {emoji && <Emoji name={emoji} size={20} />}
        {icon && <MaterialIcons name={icon} size={20} color={fg} />}
        <Text style={[styles.text, { color: fg }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  base: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.lg + 4,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  danger: { backgroundColor: colors.errorContainer },
  quietDanger: { backgroundColor: colors.surfaceContainer },
  tonal: { backgroundColor: colors.secondaryContainer },
  // Solid teal: "done" moments like "Copied ✓" (design).
  success: { backgroundColor: colors.secondary },
  disabled: {
    backgroundColor: colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  pressed: { opacity: 0.85 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { ...type.labelLg },
}));
