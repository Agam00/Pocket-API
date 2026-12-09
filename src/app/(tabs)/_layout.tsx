import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';

import { Emoji, type EmojiName } from '@/components/ui/Emoji';
import { fonts, radius } from '@/theme/tokens';
import { useSettingsStore } from '@/store/settingsStore';
import { makeStyles, useTheme } from '@/theme/useTheme';

// Playful tab bar: a 3D emoji per tab. The selected one sits in a soft indigo pill and is a bit
// bigger; the others are faded, so "where am I" is obvious at a glance.
function TabIcon({ name, focused }: { name: EmojiName; focused: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <View style={!focused && styles.faded}>
        <Emoji name={name} size={focused ? 28 : 24} />
      </View>
    </View>
  );
}

export default function TabsLayout() {
  // Header backgrounds come from the navigation theme (root _layout).
  const { colors } = useTheme();
  const styles = useStyles();
  // First launch: show the welcome cards first. (The root layout only renders once the
  // saved settings are loaded, so this never flashes for returning users.)
  const hasOnboarded = useSettingsStore((state) => state.hasOnboarded);
  if (!hasOnboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
        // Hide the tab bar while the keyboard is open, so it isn't pushed up over the inputs.
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Request',
          tabBarIcon: ({ focused }) => <TabIcon name="rocket" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="collections"
        options={{
          title: 'Collections',
          tabBarIcon: ({ focused }) => <TabIcon name="package" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused }) => <TabIcon name="clock" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon name="gear" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const useStyles = makeStyles((colors) => ({
  bar: {
    backgroundColor: colors.card,
    borderTopWidth: 2,
    borderTopColor: colors.border,
  },
  label: { fontFamily: fonts.bold, fontSize: 11 },
  pill: {
    width: 56,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: colors.primarySoft },
  faded: { opacity: 0.55 },
}));
