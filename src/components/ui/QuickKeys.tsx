import { Pressable, ScrollView, Text } from 'react-native';

import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type QuickKeysProps = {
  keys: readonly string[];
  onKey: (key: string) => void;
};

// A scrollable row of small buttons for characters that are hard to reach on a phone keyboard.
export function QuickKeys({ keys, onKey }: QuickKeysProps) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="always" // tapping a key must not close the keyboard
      contentContainerStyle={styles.row}
    >
      {keys.map((key) => (
        <Pressable
          key={key}
          onPress={() => onKey(key)}
          accessibilityRole="button"
          accessibilityLabel={`Insert ${key}`}
          style={({ pressed }) => [styles.key, pressed && styles.pressed]}
        >
          <Text style={styles.label}>{key}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { gap: spacing.xs },
  key: {
    minWidth: 36,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.border },
  label: { color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.semibold },
}));
