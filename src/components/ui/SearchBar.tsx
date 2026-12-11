import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, TextInput, View } from 'react-native';

import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // white (lists) or soft beige (inside a response card), like the design
  variant?: 'white' | 'soft';
  mono?: boolean; // search text in monospace (searching code)
  trailing?: string; // e.g. "3 matches"
};

// The design's search field: a 48 px rounded pill, 🔍 on the left, ✕ clears it in one tap.
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search',
  variant = 'white',
  mono = false,
  trailing,
}: SearchBarProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  return (
    <View style={[styles.container, variant === 'soft' && styles.soft]}>
      <MaterialIcons name="search" size={20} color={colors.onSurfaceVariant} />
      <TextInput
        style={[styles.input, mono && styles.mono]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        keyboardAppearance={scheme} // iOS: dark keyboard in dark mode
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {trailing !== undefined && <Text style={styles.trailing}>{trailing}</Text>}
      {value !== '' && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <MaterialIcons name="cancel" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  soft: { backgroundColor: colors.surfaceContainer },
  input: { flex: 1, minHeight: TOUCH, ...type.bodyMd, color: colors.onSurface },
  mono: { ...type.monoSm },
  trailing: { ...type.labelSm, color: colors.secondary },
}));
