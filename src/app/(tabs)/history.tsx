import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { HistoryItem } from '@/components/history/HistoryItem';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import {
  clearHistory,
  deleteHistory,
  listHistory,
  type HistoryEntry,
} from '@/features/history/historyRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useRequestStore } from '@/store/requestStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const fetchHistory = useCallback(() => listHistory(db), [db]);
  const { data: entries, setData: setEntries, error, reload } = useFocusData(fetchHistory);

  function openEntry(entry: HistoryEntry) {
    useRequestStore.getState().loadRequest(entry.request);
    router.navigate('/'); // jump to the Request tab
  }

  function confirmDelete(entry: HistoryEntry) {
    Alert.alert('Delete this request?', `${entry.request.method} ${entry.request.url}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteHistory(db, entry.id);
          setEntries((current) => current?.filter((e) => e.id !== entry.id) ?? null);
        },
      },
    ]);
  }

  function confirmClearAll() {
    Alert.alert('Clear all history?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: async () => {
          await clearHistory(db);
          setEntries([]);
        },
      },
    ]);
  }

  // The 4 states of async data: error → loading → empty → list.
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (entries === null) return <LoadingState />;
  if (entries.length === 0) {
    return (
      <EmptyState
        icon="time-outline"
        title="No requests yet"
        subtitle="Every request you send shows up here automatically."
      />
    );
  }

  return (
    <View style={styles.screen}>
      <FlashList
        data={entries}
        keyExtractor={(entry) => String(entry.id)}
        renderItem={({ item }) => (
          <HistoryItem entry={item} onPress={openEntry} onLongPress={confirmDelete} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.count}>
              {entries.length} {entries.length === 1 ? 'request' : 'requests'}
            </Text>
            <Pressable onPress={confirmClearAll} hitSlop={8} accessibilityRole="button">
              <Text style={styles.clear}>Clear all</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  count: { color: colors.textMuted, fontSize: fontSize.sm },
  clear: { color: colors.danger, fontSize: fontSize.sm, fontWeight: '600' },
});
