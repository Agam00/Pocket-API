import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState, type ReactNode } from 'react';
import { Alert, Text, View } from 'react-native';

import { HistoryItem } from '@/components/history/HistoryItem';
import { Button } from '@/components/ui/Button';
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
import { spacing, type } from '@/theme/tokens';
import { Character } from '@/components/ui/Character';
import { makeStyles } from '@/theme/useTheme';

export function HistoryPane({ renderHeader }: { renderHeader: (action: ReactNode) => ReactNode }) {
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

  const header = renderHeader(
    <Button
      title="Clear all"
      icon="delete-sweep"
      variant="quietDanger"
      onPress={confirmClearAll}
      disabled={!entries || entries.length === 0}
    />,
  );

  // The 4 states of async data: error → loading → empty → list.
  if (error)
    return (
      <>
        {header}
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  if (entries === null)
    return (
      <>
        {header}
        <LoadingState />
      </>
    );
  if (entries.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          emoji="clock"
          character="shrug"
          title="No requests yet"
          subtitle="Every request you send shows up here automatically."
        />
      </>
    );
  }

  // At most 500 entries, already in memory: filtering them on every keystroke is instant,
  // so no database query and no debounce needed. Derived during render, not stored in state.
  const visible = filterHistory(entries, query, filter);

  return (
    <View style={styles.screen}>
      {header}
      {/* Outside the list, so the search field never scrolls away or loses focus. */}
      <View style={styles.searchArea}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search URL, method, status…"
        />
        <View style={styles.filterRow}>
          <View style={styles.filters}>
            {HISTORY_FILTERS.map((option) => (
              <Chip
                key={option}
                label={FILTER_LABELS[option]}
                variant="filter"
                selected={filter === option}
                onPress={() => setFilter(option)}
              />
            ))}
          </View>
          <Text style={styles.count}>
            {visible.length} of {entries.length}
          </Text>
        </View>
      </View>
      <FlashList
        data={visible}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        keyExtractor={(entry) => String(entry.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <HistoryItem entry={item} onPress={openEntry} onLongPress={confirmDelete} />
        )}
        ListEmptyComponent={
          <View style={styles.noMatchArea}>
            <Character
              who="detective"
              title="No matches"
              says={`Nothing matches${query.trim() ? ` "${query.trim()}"` : ' this filter'}.`}
            />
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
  screen: { flex: 1 },
  searchArea: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  filters: { flexDirection: 'row', gap: 6 },
  count: { ...type.bodySm, color: colors.onSurfaceVariant },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  noMatchArea: { paddingTop: spacing.lg },
}));
