import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import {
  createCollection,
  defaultRequestName,
  listCollections,
  saveRequest,
  validateName,
  type Collection,
} from '@/features/collections/collectionsRepo';
import { getRequestSnapshot } from '@/store/requestStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

const NEW = 'new' as const;

type SaveRequestDialogProps = {
  onClose: () => void;
  onSaved: (collectionName: string) => void;
};

// "Save request" → name it, pick a collection (or create one), save.
export function SaveRequestDialog({ onClose, onSaved }: SaveRequestDialogProps) {
  const db = useSQLiteContext();
  // Snapshot once when the dialog opens: we save exactly what you saw.
  const [request] = useState(getRequestSnapshot);
  const [name, setName] = useState(() => defaultRequestName(request));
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
        if (list.length > 0) setTarget(list[0].id);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
    };
  }, [db]);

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
      await saveRequest(db, collectionId, name, request);
      onSaved(collectionName);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  return (
    <Dialog title="Save request" onClose={onClose}>
      <Text style={styles.label}>Name</Text>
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

      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onClose} />
        <Button title="Save" onPress={handleSave} disabled={saving || collections === null} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  chipsBox: { maxHeight: 140 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { color: colors.danger, fontSize: fontSize.sm },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
});
