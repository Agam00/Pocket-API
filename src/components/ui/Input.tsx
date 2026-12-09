import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// Accepts every normal TextInput prop (value, onChangeText, placeholder, ...),
// so it can be used anywhere a TextInput is.
export function Input({ style, onFocus, onBlur, ...rest }: TextInputProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      keyboardAppearance={scheme} // iOS: dark keyboard in dark mode
      autoCapitalize="none"
      autoCorrect={false}
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, focused && styles.focused, style]}
    />
  );
}

const useStyles = makeStyles((colors) => ({
  // White field on the cream background, with a soft 2px border (playful UI).
  input: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md - 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.card,
  },
  focused: { borderColor: colors.primary },
}));
