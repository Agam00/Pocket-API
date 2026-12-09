import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { HistoryItem } from '@/components/history/HistoryItem';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { SearchBar } from '@/components/ui/SearchBar';
import {
  clearHistory,
  deleteHistory,
  listHistory,
  type HistoryEntry,
} from '@/features/history/historyRepo';
import { filterHistory, HISTORY_FILTERS, type HistoryFilter } from '@/features/search/search';
import { useFocusData } from '@/hooks/useFocusData';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { Character } from '@/components/ui/Character';
import { makeStyles } from '@/theme/useTheme';

export default function HistoryScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const fetchHistory = useCallback(() => listHistory(db), [db]);
  const { data: entries, setData: setEntries, error, reload } = useFocusData(fetchHistory);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');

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
        emoji="clock"
        character="shrug"
        title="No requests yet"
        subtitle="Every request you send shows up here automatically."
      />
    );
  }

  // At most 500 entries, already in memory: filtering them on every keystroke is instant,
  // so no database query and no debounce needed. Derived during render, not stored in state.
  const visible = filterHistory(entries, query, filter);
  const filtering = query.trim() !== '' || filter !== 'all';

  return (
    <View style={styles.screen}>
      {/* Outside the list, so the search field never scrolls away or loses focus. */}
      <View style={styles.searchArea}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search URL, method, status" />
        <View style={styles.filters}>
          {HISTORY_FILTERS.map((option) => (
            <Chip
              key={option}
              label={FILTER_LABELS[option]}
              selected={filter === option}
              onPress={() => setFilter(option)}
            />
          ))}
        </View>
      </View>
      <FlashList
        data={visible}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        keyExtractor={(entry) => String(entry.id)}
        renderItem={({ item }) => (
          <HistoryItem entry={item} onPress={openEntry} onLongPress={confirmDelete} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.count}>
              {filtering ? `${visible.length} of ${entries.length}` : entries.length}{' '}
              {entries.length === 1 ? 'request' : 'requests'}
            </Text>
            <Pressable onPress={confirmClearAll} hitSlop={8} accessibilityRole="button">
              <Text style={styles.clear}>Clear all</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.noMatchArea}>
            <Character who="detective" size={96} />
            <Text style={styles.noMatch}>
              No requests match{query ? ` "${query.trim()}"` : ''}.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const FILTER_LABELS: Record<HistoryFilter, string> = {
  all: 'All',
  success: 'Success',
  errors: 'Errors',
};

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  searchArea: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm },
  filters: { flexDirection: 'row', gap: spacing.sm },
  noMatchArea: { alignItems: 'center', paddingTop: spacing.xl },
  noMatch: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    padding: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  count: { color: colors.textMuted, fontSize: fontSize.sm },
  clear: { color: colors.danger, fontSize: fontSize.sm, fontFamily: fonts.semibold },
}));
