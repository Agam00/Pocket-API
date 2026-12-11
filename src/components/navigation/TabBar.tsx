import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, Text, View } from 'react-native';

import type { IconName } from '@/components/ui/Button';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// Which icon each tab shows (Material icons, like the design).
const TAB_ICONS: Record<string, IconName> = {
  index: 'bolt',
  library: 'bookmarks',
  settings: 'settings',
};

// The design's tab bar: 3 equal pills on a white strip with a thin top border. The active
// tab is a peach pill with burnt-orange icon + label; the others are muted.
export function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const styles = useStyles();
  const { colors } = useTheme();

  // Only the routes that have an icon are real tabs (old routes stay hidden).
  const tabs = state.routes.filter((route) => TAB_ICONS[route.name]);
  // On Request, the Send dock sits right above the bar and already draws the top border:
  // together they look like one block (as in the design), so the bar skips its own border.
  const joinedWithDock = state.routes[state.index]?.name === 'index';

  return (
    <View
      style={[
        styles.bar,
        joinedWithDock && styles.noBorder,
        { paddingBottom: spacing.sm + insets.bottom },
      ]}
    >
      {tabs.map((route) => {
        const focused = state.routes[state.index]?.key === route.key;
        const { options } = descriptors[route.key];
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? colors.primary : colors.onSurfaceVariant;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={[styles.tab, focused && styles.tabActive]}
          >
            <MaterialIcons name={TAB_ICONS[route.name]} size={20} color={color} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  bar: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  noBorder: { borderTopWidth: 0 },
  tab: {
    flex: 1,
    minHeight: TOUCH,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: colors.surfaceVariant },
  label: { ...type.labelSm },
}));
