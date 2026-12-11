import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, View } from 'react-native';

import { radius, spacing, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

import type { IconName } from './Button';

type Option<T extends string> = { value: T; label: string; icon?: IconName };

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
  const { colors } = useTheme();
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
            {option.icon && (
              <MaterialIcons
                name={option.icon}
                size={18}
                color={selected ? colors.onSurface : colors.onSurfaceVariant}
              />
            )}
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

// The design's segmented switcher: a beige pill track with a thin border; the selected option
// is a white pill inside it.
const useStyles = makeStyles((colors) => ({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segment: {
    flex: 1, // every segment gets an equal share of the width
    minHeight: 40,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  segmentSelected: { backgroundColor: colors.surfaceContainerLowest },
  text: { ...type.labelLg, color: colors.onSurfaceVariant },
  textSelected: { color: colors.onSurface },
}));
