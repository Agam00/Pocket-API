import { Redirect, Tabs } from 'expo-router';

import { TabBar } from '@/components/navigation/TabBar';
import { useSettingsStore } from '@/store/settingsStore';

// 3 tabs (redesign): Request, Library (Collections + History), Settings. The bar itself is our
// own component (TabBar), drawn exactly like the design.
export default function TabsLayout() {
  // First launch: show the welcome cards first. (The root layout only renders once the
  // saved settings are loaded, so this never flashes for returning users.)
  const hasOnboarded = useSettingsStore((state) => state.hasOnboarded);
  if (!hasOnboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        // Hide the tab bar while the keyboard is open, so it isn't pushed up over the inputs.
        tabBarHideOnKeyboard: true,
      }}
    >
      {/* Request draws its own top row (environment pill + round actions), like the design. */}
      <Tabs.Screen name="index" options={{ title: 'Request', headerShown: false }} />
      {/* Library draws its own big title, like the design. */}
      <Tabs.Screen name="library" options={{ title: 'Library', headerShown: false }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', headerShown: false }} />
    </Tabs>
  );
}
