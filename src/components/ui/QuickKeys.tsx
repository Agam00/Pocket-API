import { Pressable, ScrollView, Text } from 'react-native';

import { radius, spacing, TOUCH, type } from '@/theme/tokens';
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
          style={({ pressed }) => [
            styles.key,
            /[a-z]{3,}/i.test(key) && styles.wordKey,
            pressed && styles.pressed,
          ]}
        >
          {/* Words ("Paste") in the label font, symbols and URL bits in mono, like the design. */}
          <Text
            style={
              /[a-z]{3,}/i.test(key) && !key.includes('/') && !key.includes('.')
                ? styles.word
                : styles.symbol
            }
          >
            {key}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { gap: 6, paddingBottom: spacing.xs },
  key: {
    minWidth: TOUCH,
    minHeight: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: radius.default,
    backgroundColor: colors.surfaceContainer,
  },
  wordKey: { backgroundColor: colors.surfaceContainerHigh, paddingHorizontal: spacing.md },
  pressed: { opacity: 0.7 },
  word: { ...type.labelLg, color: colors.onSurface },
  symbol: { ...type.monoSm, color: colors.onSurface },
}));
