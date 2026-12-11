import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { radius, spacing, type } from '@/theme/tokens';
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
  // White field with a thin warm border (the design's text inputs).
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radius.default,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...type.bodyMd,
    color: colors.onSurface,
    backgroundColor: colors.surfaceContainerLowest,
  },
  focused: { borderColor: colors.primary, borderWidth: 1.5 },
}));
