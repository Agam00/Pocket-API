import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';

import { deleteHistoryOlderThan } from '@/features/history/historyRepo';
import { useSettingsStore } from '@/store/settingsStore';

// Renders nothing. When the app starts, and whenever the "Keep history" setting changes,
// it deletes history entries older than the chosen number of days.
export function HistoryAutoClean() {
  const db = useSQLiteContext();
  const days = useSettingsStore((state) => state.historyRetentionDays);

  useEffect(() => {
    deleteHistoryOlderThan(db, days).catch((error: unknown) =>
      console.warn('Could not clean old history', error),
    );
  }, [db, days]);

  return null;
}
