import { Pressable, ScrollView, Text } from 'react-native';

import { radius, TOUCH, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type Option<T extends string> = { value: T; label: string };

// The design's editor tabs: a sideways-scrolling row of 48 px pills. The selected one is
// INVERTED (dark pill, light text) so it stands out from the soft beige ones.
export function PillTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            style={[styles.tab, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.textSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { gap: 6 },
  tab: {
    minHeight: TOUCH,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  selected: { backgroundColor: colors.onSurface },
  text: { ...type.labelLg, color: colors.onSurfaceVariant },
  textSelected: { color: colors.surface },
}));
