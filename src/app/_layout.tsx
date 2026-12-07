import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

import { ActiveEnvironmentLoader } from '@/components/environments/ActiveEnvironmentLoader';
import { migrateDb } from '@/db/migrations';

export default function RootLayout() {
  return (
    // Opens the database file once for the whole app. onInit (our migrations) finishes before
    // any screen renders, so screens can always use the tables.
    <SQLiteProvider databaseName="pocket-api.db" onInit={migrateDb}>
      <ActiveEnvironmentLoader />
      <Stack>
        {/* The tab navigator is one screen of the root stack. Hide the stack header: each tab has its own. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </SQLiteProvider>
  );
}
