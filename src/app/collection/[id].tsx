import { FlashList } from '@shopify/flash-list';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import {
  deleteSavedRequest,
  getCollection,
  listSavedRequests,
  type SavedRequest,
} from '@/features/collections/collectionsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useRequestStore } from '@/store/requestStore';
import { colors, fontSize, spacing } from '@/theme/tokens';
import { METHOD_COLORS } from '@/types/http';

// A dynamic route: the file name [id] means the URL /collection/3 gives us id = "3".
export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collectionId = Number(id);
  const db = useSQLiteContext();

  // Load the collection and its requests together. Promise.all runs both queries at once.
  const fetchCollection = useCallback(async () => {
    const [collection, requests] = await Promise.all([
      getCollection(db, collectionId),
      listSavedRequests(db, collectionId),
    ]);
    return { collection, requests };
  }, [db, collectionId]);
  const { data, setData, error, reload } = useFocusData(fetchCollection);

  function openRequest(saved: SavedRequest) {
    useRequestStore.getState().loadRequest(saved.request);
    router.navigate('/'); // back to the Request tab
  }

  function confirmDelete(saved: SavedRequest) {
    Alert.alert(`Delete "${saved.name}"?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSavedRequest(db, saved.id);
          setData((current) =>
            current
              ? { ...current, requests: current.requests.filter((r) => r.id !== saved.id) }
              : current,
          );
        },
      },
    ]);
  }

  // <Stack.Screen> inside a screen sets that screen's header from here.
  const header = <Stack.Screen options={{ title: data?.collection?.name ?? 'Collection' }} />;

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (data === null) return <LoadingState />;

  if (data.collection === null) {
    return (
      <>
        {header}
        <EmptyState
          icon="alert-circle-outline"
          title="Collection not found"
          subtitle="It may have been deleted."
        />
      </>
    );
  }

  if (data.requests.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          icon="bookmark-outline"
          title="No saved requests"
          subtitle="Open a request in the Request tab and tap the bookmark icon to save it here."
        />
      </>
    );
  }

  return (
    <View style={styles.screen}>
      {header}
      <FlashList
        data={data.requests}
        keyExtractor={(saved) => String(saved.id)}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openRequest(item)}
            onLongPress={() => confirmDelete(item)}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityHint="Opens this request. Long press to delete."
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Text style={[styles.method, { color: METHOD_COLORS[item.request.method] }]}>
              {item.request.method}
            </Text>
            <View style={styles.main}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.url} numberOfLines={1}>
                {item.request.url}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surface },
  method: { width: 64, fontSize: fontSize.sm, fontWeight: '700' },
  main: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  url: { color: colors.textMuted, fontSize: fontSize.sm },
});
