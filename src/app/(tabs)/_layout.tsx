import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ACTIVE_COLOR = '#208AEF';
const INACTIVE_COLOR = '#8E8E93';

type TabIconProps = {
  focused: boolean;
  size: number;
  filled: IconName;
  outline: IconName;
};

// The selected tab shows a filled, blue icon; the others show a grey outline.
function TabIcon({ focused, size, filled, outline }: TabIconProps) {
  return (
    <Ionicons
      name={focused ? filled : outline}
      size={size}
      color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
    />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        // Hide the tab bar while the keyboard is open, so it isn't pushed up over the inputs.
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Request',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} filled="rocket" outline="rocket-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="collections"
        options={{
          title: 'Collections',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} filled="folder" outline="folder-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} filled="time" outline="time-outline" />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} filled="settings" outline="settings-outline" />
          ),
        }}
      />
    </Tabs>
  );
}
