import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  SplineSans_400Regular,
  SplineSans_500Medium,
  SplineSans_600SemiBold,
  SplineSans_700Bold,
} from '@expo-google-fonts/spline-sans';
import {
  SplineSansMono_400Regular,
  SplineSansMono_500Medium,
  SplineSansMono_600SemiBold,
} from '@expo-google-fonts/spline-sans-mono';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { ActiveEnvironmentLoader } from '@/components/environments/ActiveEnvironmentLoader';
import { HistoryAutoClean } from '@/components/history/HistoryAutoClean';
import { migrateDb } from '@/db/migrations';
import { fonts, type Colors } from '@/theme/tokens';
import { useSettingsHydrated } from '@/store/settingsStore';
import { useTheme } from '@/theme/useTheme';

// Keep the splash screen up until the fonts are ready, so text never "jumps" from the
// system font to ours. (Runs once, when this file is first loaded.)
SplashScreen.preventAutoHideAsync().catch(() => {});

// Navigation (headers, tab bar, screen backgrounds) gets its colors from a "theme" object.
// We build it from OUR palette so navigation and screens always match.
function navigationTheme(scheme: 'light' | 'dark', colors: Colors): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    // Header titles and tab labels in our rounded font, too.
    fonts: {
      regular: { fontFamily: fonts.body, fontWeight: 'normal' },
      medium: { fontFamily: fonts.medium, fontWeight: 'normal' },
      bold: { fontFamily: fonts.headline, fontWeight: 'normal' }, // header titles: Bricolage
      heavy: { fontFamily: fonts.headline, fontWeight: 'normal' },
    },
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background, // headers and the tab bar
      text: colors.text,
      border: colors.border,
    },
  };
}

export default function RootLayout() {
  const { scheme, colors } = useTheme();
  // Load each weight we use (see `fonts` in tokens.ts). fontError: carry on with system fonts.
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    SplineSans_400Regular,
    SplineSans_500Medium,
    SplineSans_600SemiBold,
    SplineSans_700Bold,
    SplineSansMono_400Regular,
    SplineSansMono_500Medium,
    SplineSansMono_600SemiBold,
  });
  const fontsReady = fontsLoaded || fontError !== null;
  // Saved settings (theme, "has seen onboarding"...) load asynchronously. Wait for them too,
  // so the first screen is the RIGHT one and in the right theme.
  const settingsReady = useSettingsHydrated();
  const ready = fontsReady && settingsReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // The window behind the app (seen briefly during screen changes and keyboard animations).
  // Without this, dark mode can "flash" white.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  if (!ready) return null; // the splash screen is still showing

  return (
    // Opens the database file once for the whole app. onInit (our migrations) finishes before
    // any screen renders, so screens can always use the tables.
    <SQLiteProvider databaseName="pocket-api.db" onInit={migrateDb}>
      <ThemeProvider value={navigationTheme(scheme, colors)}>
        {/* Status bar icons: dark on a light app, light on a dark app. */}
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <ActiveEnvironmentLoader />
        <HistoryAutoClean />
        <Stack>
          {/* The tab navigator is one screen of the root stack. Hide the stack header: each tab has its own. */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* Full screen, and no swipe-back: the only ways out are Skip and Get started. */}
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
