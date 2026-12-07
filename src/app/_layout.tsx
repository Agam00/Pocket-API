import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { ActiveEnvironmentLoader } from '@/components/environments/ActiveEnvironmentLoader';
import { HistoryAutoClean } from '@/components/history/HistoryAutoClean';
import { migrateDb } from '@/db/migrations';
import type { Colors } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Navigation (headers, tab bar, screen backgrounds) gets its colors from a "theme" object.
// We build it from OUR palette so navigation and screens always match.
function navigationTheme(scheme: 'light' | 'dark', colors: Colors): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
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

  // The window behind the app (seen briefly during screen changes and keyboard animations).
  // Without this, dark mode can "flash" white.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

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
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
