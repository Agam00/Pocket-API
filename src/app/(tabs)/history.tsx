import Ionicons from '@expo/vector-icons/Ionicons';
import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { HistoryItem } from '@/components/history/HistoryItem';
import { Button } from '@/components/ui/Button';
import {
  clearHistory,
  deleteHistory,
  listHistory,
  type HistoryEntry,
} from '@/features/history/historyRepo';
import { useRequestStore } from '@/store/requestStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  // null = still loading the first time. [] = loaded, but empty.
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // isActive() lets us ignore a result that arrives after the user already left the tab.
  const load = useCallback(
    (isActive: () => boolean = () => true) => {
      listHistory(db)
        .then((list) => {
          if (!isActive()) return;
          setEntries(list);
          setLoadError(null);
        })
        .catch((error: unknown) => {
          if (isActive()) setLoadError(error instanceof Error ? error.message : String(error));
        });
    },
    [db],
  );

  // Tabs stay mounted, so a normal useEffect would load only once.
  // useFocusEffect runs every time this tab comes into view → always fresh after a Send.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      load(() => active);
      return () => {
        active = false;
      };
    }, [load]),
  );

  function retry() {
    setLoadError(null);
    setEntries(null); // show the spinner again
    load();
  }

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
  if (loadError) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Couldn&apos;t load history</Text>
        <Text style={styles.subtitle}>{loadError}</Text>
        <Button title="Try again" onPress={retry} />
      </View>
    );
  }

  if (entries === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (entries.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="time-outline" size={48} color={colors.textMuted} />
        <Text style={styles.title}>No requests yet</Text>
        <Text style={styles.subtitle}>Every request you send shows up here automatically.</Text>
      </View>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '600' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  count: { color: colors.textMuted, fontSize: fontSize.sm },
  clear: { color: colors.danger, fontSize: fontSize.sm, fontWeight: '600' },
});
