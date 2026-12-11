import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import {
  copyName,
  createCollection,
  defaultRequestName,
  listCollections,
  saveRequest,
  updateSavedRequest,
  validateName,
  type Collection,
} from '@/features/collections/collectionsRepo';
import { getRequestSnapshot, useRequestStore } from '@/store/requestStore';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

const NEW = 'new' as const;

type SaveRequestDialogProps = {
  onClose: () => void;
  onSaved: (title: string, message: string) => void;
};

// "Save request" → name it, pick a collection (or create one), save.
// If the request was opened from a collection, it first offers "Update" (overwrite it).
export function SaveRequestDialog({ onClose, onSaved }: SaveRequestDialogProps) {
  const styles = useStyles();
  const db = useSQLiteContext();
  // Snapshot once when the dialog opens: we save exactly what you saw.
  const [request] = useState(getRequestSnapshot);
  const [source, setSource] = useState(() => useRequestStore.getState().source);
  // Saving a copy of "Login"? Suggest "Login (copy)" instead of a generic name.
  const [name, setName] = useState(() =>
    source ? copyName(source.name) : defaultRequestName(request),
  );
  const [collections, setCollections] = useState<Collection[] | null>(null);
  const [target, setTarget] = useState<number | typeof NEW>(NEW);
  const [newCollectionName, setNewCollectionName] = useState('My requests');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Load the collections once when the dialog opens. Pre-select the first one.
  useEffect(() => {
    let active = true;
    listCollections(db)
      .then((list) => {
        if (!active) return;
        setCollections(list);
        // Pre-select the collection it came from, else the first one.
        const preferred = list.find((c) => c.id === source?.collectionId) ?? list[0];
        if (preferred) setTarget(preferred.id);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
    };
    // Runs once when the dialog opens (source is read once, at that moment).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  async function handleUpdate() {
    if (!source) return;
    setSaving(true);
    try {
      const updated = await updateSavedRequest(db, source.savedRequestId, request);
      if (!updated) {
        // Deleted since it was opened: say so and fall back to "save as new".
        useRequestStore.getState().forgetSource();
        setSource(null);
        setSaving(false);
        return setError(`"${source.name}" no longer exists. Save it as a new request below.`);
      }
      useRequestStore.getState().markSaved(source);
      onSaved('Updated', `"${source.name}" in "${source.collectionName}" was updated.`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  async function handleSave() {
    if (request.url.trim() === '') return setError('Enter a URL before saving.');
    const nameProblem = validateName(name);
    if (nameProblem) return setError(`Request name: ${nameProblem}`);
    if (target === NEW) {
      const collectionProblem = validateName(newCollectionName);
      if (collectionProblem) return setError(`Collection name: ${collectionProblem}`);
    }

    setSaving(true);
    try {
      let collectionId: number;
      let collectionName: string;
      if (target === NEW) {
        collectionName = newCollectionName.trim();
        collectionId = await createCollection(db, collectionName);
      } else {
        collectionId = target;
        collectionName = collections?.find((c) => c.id === target)?.name ?? '';
      }
      const savedRequestId = await saveRequest(db, collectionId, name, request);
      // From now on the editor is linked to the NEW saved request.
      useRequestStore
        .getState()
        .markSaved({ savedRequestId, name: name.trim(), collectionId, collectionName });
      onSaved('Saved', `Saved to "${collectionName}".`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  return (
    <Dialog title="Save request" onClose={onClose}>
      {source && (
        <Text style={styles.muted}>
          Opened from &apos;{source.name}&apos; in {source.collectionName}.
        </Text>
      )}
      <Text style={styles.label}>Request name</Text>
      <Input
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError(null);
        }}
        autoCapitalize="sentences"
        accessibilityLabel="Request name"
      />

      <Text style={styles.label}>Collection</Text>
      {collections === null ? (
        <Text style={styles.muted}>Loading…</Text>
      ) : (
        <ScrollView style={styles.chipsBox} contentContainerStyle={styles.chips}>
          {collections.map((collection) => (
            <Chip
              key={collection.id}
              label={collection.name}
              selected={target === collection.id}
              onPress={() => setTarget(collection.id)}
            />
          ))}
          <Chip label="+ New" selected={target === NEW} onPress={() => setTarget(NEW)} />
        </ScrollView>
      )}

      {target === NEW && (
        <Input
          value={newCollectionName}
          onChangeText={(text) => {
            setNewCollectionName(text);
            setError(null);
          }}
          placeholder="New collection name"
          autoCapitalize="sentences"
          accessibilityLabel="New collection name"
        />
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {/* Design: "Save as new" | "Update 'X'" side by side; a new request just has Save. */}
      {source ? (
        <View style={styles.actions}>
          <View style={styles.half}>
            <Button
              title="Save as new"
              variant="secondary"
              onPress={handleSave}
              disabled={saving || collections === null}
              fullWidth
            />
          </View>
          <View style={styles.half}>
            <Button
              title={`Update '${source.name}'`}
              onPress={handleUpdate}
              disabled={saving}
              accessibilityLabel="Update saved request"
              fullWidth
            />
          </View>
        </View>
      ) : (
        <Button
          title="Save"
          icon="bookmark-add"
          onPress={handleSave}
          disabled={saving || collections === null}
          fullWidth
        />
      )}
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  label: { ...type.labelLg, color: colors.onSurface },
  muted: { ...type.bodySm, color: colors.onSurfaceVariant },
  chipsBox: { maxHeight: 140 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { ...type.bodySm, color: colors.error },
  actions: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
}));
