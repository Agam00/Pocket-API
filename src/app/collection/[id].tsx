import { FlashList } from '@shopify/flash-list';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { MoveRequestDialog } from '@/components/collections/MoveRequestDialog';
import { ActionMenuDialog } from '@/components/ui/ActionMenuDialog';
import { IconButton } from '@/components/ui/IconButton';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { TextPromptDialog } from '@/components/ui/TextPromptDialog';
import {
  deleteCollection,
  deleteSavedRequest,
  duplicateSavedRequest,
  getCollection,
  listSavedRequests,
  moveSavedRequest,
  renameCollection,
  renameSavedRequest,
  type SavedRequest,
} from '@/features/collections/collectionsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useRequestStore } from '@/store/requestStore';
import { spacing, type } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { MethodPill } from '@/components/ui/Pills';
import { makeStyles } from '@/theme/useTheme';

// A dynamic route: the file name [id] means the URL /collection/3 gives us id = "3".
export default function CollectionScreen() {
  const styles = useStyles();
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
  // The header's ⋮: rename or delete the whole collection.
  const [collectionDialog, setCollectionDialog] = useState<'menu' | 'rename' | null>(null);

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

  function confirmDeleteCollection() {
    const collection = data?.collection;
    if (!collection) return;
    const count = data.requests.length;
    Alert.alert(
      `Delete "${collection.name}"?`,
      count > 0
        ? `Its ${count} saved ${count === 1 ? 'request' : 'requests'} will be deleted too.`
        : undefined,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCollection(db, collection.id); // CASCADE removes its requests
            router.back();
          },
        },
      ],
    );
  }

  const count = data?.requests.length ?? 0;
  // Our own header (design 11): ← name, "N saved requests", ⋮ for the collection.
  const header = (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader
        title={data?.collection?.name ?? 'Collection'}
        subtitle={
          data?.collection ? `${count} saved ${count === 1 ? 'request' : 'requests'}` : undefined
        }
        backLabel="Back to Collections"
        right={
          data?.collection ? (
            <IconButton
              icon="more-vert"
              plain
              onPress={() => setCollectionDialog('menu')}
              accessibilityLabel="Collection options"
            />
          ) : null
        }
      />
    </>
  );

  const collectionDialogs = data?.collection && (
    <>
      {collectionDialog === 'menu' && (
        <ActionMenuDialog
          title={data.collection.name}
          onClose={() => setCollectionDialog((d) => (d === 'menu' ? null : d))}
          actions={[
            { label: 'Rename', icon: 'edit', onPress: () => setCollectionDialog('rename') },
            {
              label: 'Delete',
              icon: 'delete-outline',
              destructive: true,
              onPress: confirmDeleteCollection,
            },
          ]}
        />
      )}
      {collectionDialog === 'rename' && (
        <TextPromptDialog
          title="Rename collection"
          initialValue={data.collection.name}
          confirmLabel="Save"
          onConfirm={async (name) => {
            await renameCollection(db, collectionId, name);
            await refresh();
          }}
          onClose={() => setCollectionDialog(null)}
        />
      )}
    </>
  );

  if (error)
    return (
      <View style={styles.screen}>
        {header}
        <ErrorState message={error} onRetry={reload} />
      </View>
    );
  if (data === null)
    return (
      <View style={styles.screen}>
        {header}
        <LoadingState />
      </View>
    );

  if (data.collection === null) {
    return (
      <View style={styles.screen}>
        {header}
        <EmptyState
          emoji="search"
          character="detective"
          title="Collection not found"
          subtitle="It may have been deleted."
        />
      </View>
    );
  }

  if (data.requests.length === 0) {
    return (
      <View style={styles.screen}>
        {header}
        <EmptyState
          emoji="package"
          character="tipper"
          title="No saved requests"
          subtitle="Open a request in the Request tab and tap the bookmark icon to save it here."
        />
        {collectionDialogs}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {header}
      <FlashList
        data={data.requests}
        keyExtractor={(saved) => String(saved.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          // Design: card with [METHOD] Name on top, the URL in mono under it, ⋮ on the right.
          <View style={styles.row}>
            <Pressable
              onPress={() => openRequest(item)}
              onLongPress={() => setDialog({ mode: 'menu', saved: item })}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              accessibilityHint="Opens this request. Long press for more options."
              style={({ pressed }) => [styles.main, pressed && styles.pressed]}
            >
              <View style={styles.titleRow}>
                <MethodPill method={item.request.method} small />
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
              <Text style={styles.url} numberOfLines={1}>
                {item.request.url}
              </Text>
            </Pressable>
            {/* A visible ⋮ button: long press alone is hard to discover. */}
            <IconButton
              icon="more-vert"
              plain
              onPress={() => setDialog({ mode: 'menu', saved: item })}
              accessibilityLabel={`More options for ${item.name}`}
            />
          </View>
        )}
      />

      {dialog?.mode === 'menu' && (
        <ActionMenuDialog
          title={dialog.saved.name}
          onClose={() => setDialog((d) => (d?.mode === 'menu' ? null : d))}
          actions={[
            {
              label: 'Rename',
              icon: 'edit',
              onPress: () => setDialog({ mode: 'rename', saved: dialog.saved }),
            },
            { label: 'Duplicate', icon: 'content-copy', onPress: () => duplicate(dialog.saved) },
            {
              label: 'Move to…',
              icon: 'drive-file-move',
              onPress: () => setDialog({ mode: 'move', saved: dialog.saved }),
            },
            {
              label: 'Delete',
              icon: 'delete-outline',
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
      {collectionDialogs}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  row: {
    ...cardStyle(colors),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 10,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  main: { flex: 1, gap: 4, paddingVertical: spacing.xs },
  pressed: { opacity: 0.7 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, ...type.titleMd, color: colors.onSurface },
  url: { ...type.monoSm, color: colors.onSurfaceVariant },
}));
