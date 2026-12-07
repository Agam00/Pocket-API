import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import type { Colors } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type TabIconProps = {
  focused: boolean;
  colors: Colors;
  size: number;
  filled: IconName;
  outline: IconName;
};

// The selected tab shows a filled, blue icon; the others show a grey outline.
function TabIcon({ focused, size, filled, outline, colors }: TabIconProps) {
  return (
    <Ionicons
      name={focused ? filled : outline}
      size={size}
      color={focused ? colors.primary : colors.textMuted}
    />
  );
}

export default function TabsLayout() {
  // Header and tab bar backgrounds come from the navigation theme (root _layout).
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        // Hide the tab bar while the keyboard is open, so it isn't pushed up over the inputs.
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Request',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon
              focused={focused}
              size={size}
              colors={colors}
              filled="rocket"
              outline="rocket-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="collections"
        options={{
          title: 'Collections',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon
              focused={focused}
              size={size}
              colors={colors}
              filled="folder"
              outline="folder-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon
              focused={focused}
              size={size}
              colors={colors}
              filled="time"
              outline="time-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon
              focused={focused}
              size={size}
              colors={colors}
              filled="settings"
              outline="settings-outline"
            />
          ),
        }}
      />
    </Tabs>
  );
}
