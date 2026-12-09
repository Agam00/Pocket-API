import { Pressable, Text } from 'react-native';

import { EDGE, fontSize, fonts, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  accessibilityLabel?: string;
};

// A "chunky" button (playful UI): a solid, darker EDGE under the button makes it look like a
// key you can press. While the finger is down, the button moves DOWN by the edge's height and
// the edge disappears, so it looks pushed in. The total height never changes (the top margin
// replaces the edge), so nothing around it jumps.
export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
}: ButtonProps) {
  const styles = useStyles();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      // `pressed` is true while the finger is down, so the button can look pushed.
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !disabled ? styles.pressed : styles.raised,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.text, variant === 'secondary' ? styles.textSecondary : styles.textOn]}>
        {title}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  base: {
    minHeight: 48, // a comfortable touch target
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primaryEdge },
  danger: { backgroundColor: colors.danger, borderColor: colors.dangerEdge },
  secondary: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  raised: { borderBottomWidth: EDGE },
  pressed: { borderBottomWidth: 0, marginTop: EDGE },
  disabled: { opacity: 0.5 },
  text: { fontSize: fontSize.md, fontFamily: fonts.bold, letterSpacing: 0.3 },
  textOn: { color: colors.textOnPrimary },
  textSecondary: { color: colors.primary },
}));
