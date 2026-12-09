import Ionicons from '@expo/vector-icons/Ionicons';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  searchSavedRequests,
  type SavedRequestMatch,
} from '@/features/collections/collectionsRepo';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { MethodPill } from '@/components/ui/Pills';
import { makeStyles, useTheme } from '@/theme/useTheme';

// Saved requests from EVERY collection that match the search.
export function SavedRequestSearchResults({ query }: { query: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  // Wait until typing pauses, then run ONE query.
  const debouncedQuery = useDebouncedValue(query.trim(), 250);
  const [results, setResults] = useState<SavedRequestMatch[] | null>(null);

  useEffect(() => {
    // `active` guards against a slow, OLD query finishing after a newer one
    // ("race condition"): only the latest search may set the results.
    let active = true;
    searchSavedRequests(db, debouncedQuery)
      .then((matches) => active && setResults(matches))
      .catch(() => active && setResults([]));
    return () => {
      active = false;
    };
  }, [db, debouncedQuery]);

  function open(match: SavedRequestMatch) {
    useRequestStore.getState().loadRequest(match.request, {
      savedRequestId: match.id,
      name: match.name,
      collectionId: match.collectionId,
      collectionName: match.collectionName,
    });
    router.navigate('/');
  }

  // While typing, the previous results stay on screen (no flicker) until the new ones arrive.
  if (results === null || debouncedQuery === '') {
    return <Text style={styles.message}>Searching…</Text>;
  }

  return (
    <FlashList
      data={results}
      keyExtractor={(match) => String(match.id)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      renderItem={({ item }) => (
        <Pressable
          onPress={() => open(item)}
          accessibilityRole="button"
          accessibilityLabel={`${item.name}, in ${item.collectionName}`}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <MethodPill method={item.request.method} small />
          <View style={styles.main}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.meta}>
              <Ionicons name="folder-outline" size={13} color={colors.textMuted} />
              <Text style={styles.muted} numberOfLines={1}>
                {item.collectionName} · {item.request.url}
              </Text>
            </View>
          </View>
        </Pressable>
      )}
      ListEmptyComponent={
        <Text style={styles.message}>No saved requests match &quot;{debouncedQuery}&quot;.</Text>
      }
    />
  );
}

const useStyles = makeStyles((colors) => ({
  // A chunky card per row (playful UI), with space around it.
  row: {
    ...cardStyle(colors),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: { backgroundColor: colors.surface },
  main: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: fontSize.md, fontFamily: fonts.semibold },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  muted: { flex: 1, color: colors.textMuted, fontSize: fontSize.sm },
  message: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    padding: spacing.xl,
  },
}));
