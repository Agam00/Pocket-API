import { Pressable, Text, View } from 'react-native';

import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type Option<T extends string> = { value: T; label: string };

type SegmentedTabsProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

// Generic over T, so `value` and `onChange` only accept the values listed in `options`.
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
}: SegmentedTabsProps<T>) {
  const styles = useStyles();
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text
              style={[styles.text, selected && styles.textSelected]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segment: {
    flex: 1, // every segment gets an equal share of the width
    paddingVertical: spacing.sm,
    borderRadius: radius.md - spacing.xs,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  // Selected = a small chunky indigo pill (darker bottom edge), like the buttons.
  segmentSelected: {
    backgroundColor: colors.primary,
    borderBottomWidth: 3,
    borderColor: colors.primaryEdge,
  },
  text: { fontSize: fontSize.sm, fontFamily: fonts.bold, color: colors.textMuted },
  textSelected: { color: colors.textOnPrimary },
}));
