import { FlashList } from '@shopify/flash-list';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { MoveRequestDialog } from '@/components/collections/MoveRequestDialog';
import { ActionMenuDialog } from '@/components/ui/ActionMenuDialog';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { TextPromptDialog } from '@/components/ui/TextPromptDialog';
import {
  deleteSavedRequest,
  duplicateSavedRequest,
  getCollection,
  listSavedRequests,
  moveSavedRequest,
  renameSavedRequest,
  type SavedRequest,
} from '@/features/collections/collectionsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { MethodPill } from '@/components/ui/Pills';
import { makeStyles, useTheme } from '@/theme/useTheme';

// A dynamic route: the file name [id] means the URL /collection/3 gives us id = "3".
export default function CollectionScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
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

  // Which dialog is open for which request (only one at a time).
  const [dialog, setDialog] = useState<{
    mode: 'menu' | 'rename' | 'move';
    saved: SavedRequest;
  } | null>(null);

  // Reload the list without showing the loading spinner (no flicker after an action).
  async function refresh() {
    setData(await fetchCollection());
  }

  async function duplicate(saved: SavedRequest) {
    await duplicateSavedRequest(db, saved.id);
    await refresh();
  }

  function openRequest(saved: SavedRequest) {
    // Remember where it came from, so Save can offer "Update" instead of a duplicate.
    useRequestStore.getState().loadRequest(saved.request, {
      savedRequestId: saved.id,
      name: saved.name,
      collectionId,
      collectionName: data?.collection?.name ?? '',
    });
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
          emoji="search"
          character="detective"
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
          emoji="package"
          character="tipper"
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
            onLongPress={() => setDialog({ mode: 'menu', saved: item })}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityHint="Opens this request. Long press for more options."
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <MethodPill method={item.request.method} small />
            <View style={styles.main}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.url} numberOfLines={1}>
                {item.request.url}
              </Text>
            </View>
            {/* A visible ⋮ button: long press alone is hard to discover. */}
            <Pressable
              onPress={() => setDialog({ mode: 'menu', saved: item })}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`More options for ${item.name}`}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={colors.textMuted} />
            </Pressable>
          </Pressable>
        )}
      />

      {dialog?.mode === 'menu' && (
        <ActionMenuDialog
          title={dialog.saved.name}
          onClose={() => setDialog((d) => (d?.mode === 'menu' ? null : d))}
          actions={[
            {
              label: 'Rename',
              icon: 'pencil-outline',
              onPress: () => setDialog({ mode: 'rename', saved: dialog.saved }),
            },
            { label: 'Duplicate', icon: 'copy-outline', onPress: () => duplicate(dialog.saved) },
            {
              label: 'Move to…',
              icon: 'folder-open-outline',
              onPress: () => setDialog({ mode: 'move', saved: dialog.saved }),
            },
            {
              label: 'Delete',
              icon: 'trash-outline',
              destructive: true,
              onPress: () => confirmDelete(dialog.saved),
            },
          ]}
        />
      )}

      {dialog?.mode === 'rename' && (
        <TextPromptDialog
          title="Rename request"
          initialValue={dialog.saved.name}
          confirmLabel="Save"
          onConfirm={async (name) => {
            await renameSavedRequest(db, dialog.saved.id, name);
            await refresh();
          }}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.mode === 'move' && (
        <MoveRequestDialog
          requestName={dialog.saved.name}
          currentCollectionId={collectionId}
          onMove={async (target) => {
            await moveSavedRequest(db, dialog.saved.id, target.id);
            setDialog(null);
            await refresh();
            Alert.alert('Moved', `"${dialog.saved.name}" is now in "${target.name}".`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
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
  url: { color: colors.textMuted, fontSize: fontSize.sm },
}));
