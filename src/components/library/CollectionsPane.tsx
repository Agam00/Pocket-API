import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { type ReactNode, useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { SavedRequestSearchResults } from '@/components/collections/SavedRequestSearchResults';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { SearchBar } from '@/components/ui/SearchBar';
import { TextPromptDialog } from '@/components/ui/TextPromptDialog';
import {
  createCollection,
  deleteCollection,
  listCollections,
  renameCollection,
  type Collection,
} from '@/features/collections/collectionsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { spacing, type } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { makeStyles, useTheme } from '@/theme/useTheme';

// Which name dialog is open (if any).
type Prompt = { mode: 'create' } | { mode: 'rename'; collection: Collection } | null;

export function CollectionsPane({
  renderHeader,
}: {
  renderHeader: (action: ReactNode) => ReactNode;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const fetchCollections = useCallback(() => listCollections(db), [db]);
  const { data: collections, error, reload } = useFocusData(fetchCollections);
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [query, setQuery] = useState('');

  function openCollection(collection: Collection) {
    // Dynamic route: src/app/collection/[id].tsx receives id = "3".
    router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } });
  }

  function showOptions(collection: Collection) {
    Alert.alert(collection.name, undefined, [
      { text: 'Rename', onPress: () => setPrompt({ mode: 'rename', collection }) },
      { text: 'Delete', style: 'destructive', onPress: () => confirmDelete(collection) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function confirmDelete(collection: Collection) {
    const count = collection.requestCount;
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
            reload();
          },
        },
      ],
    );
  }

  async function handlePromptConfirm(name: string) {
    if (prompt?.mode === 'rename') await renameCollection(db, prompt.collection.id, name);
    else await createCollection(db, name);
    reload();
  }

  const dialog = prompt && (
    <TextPromptDialog
      title={prompt.mode === 'create' ? 'New collection' : 'Rename collection'}
      initialValue={prompt.mode === 'rename' ? prompt.collection.name : ''}
      placeholder="e.g. My API"
      confirmLabel={prompt.mode === 'create' ? 'Create' : 'Save'}
      onConfirm={handlePromptConfirm}
      onClose={() => setPrompt(null)}
    />
  );

  const header = renderHeader(
    <Button
      title="New collection"
      icon="create-new-folder"
      onPress={() => setPrompt({ mode: 'create' })}
    />,
  );

  if (error)
    return (
      <>
        {header}
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  if (collections === null)
    return (
      <>
        {header}
        <LoadingState />
      </>
    );

  if (collections.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          emoji="package"
          character="tipper"
          title="No collections yet"
          subtitle="Group the requests you use often. Save one from the Request tab with the bookmark icon."
          action={<Button title="New collection" onPress={() => setPrompt({ mode: 'create' })} />}
        />
        {dialog}
      </>
    );
  }

  const searching = query.trim() !== '';

  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.searchArea}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search all saved requests…" />
      </View>
      {searching ? (
        <SavedRequestSearchResults query={query} />
      ) : (
        <FlashList
          data={collections}
          keyExtractor={(collection) => String(collection.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openCollection(item)}
              onLongPress={() => showOptions(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${item.requestCount} requests`}
              accessibilityHint="Opens the collection. Long press to rename or delete."
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.main}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.muted}>
                  {item.requestCount} {item.requestCount === 1 ? 'request' : 'requests'} • Hold to
                  rename or delete
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.onSurfaceVariant} />
            </Pressable>
          )}
        />
      )}
      {dialog}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1 },
  searchArea: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  // Design: white card, title + "N requests • Hold to rename or delete", chevron.
  row: {
    ...cardStyle(colors),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: 10,
    padding: spacing.lg,
  },
  pressed: { opacity: 0.8 },
  main: { flex: 1, gap: 2 },
  name: { ...type.titleMd, color: colors.onSurface },
  muted: { ...type.bodySm, color: colors.onSurfaceVariant },
}));
