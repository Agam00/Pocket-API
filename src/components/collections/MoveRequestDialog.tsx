import Ionicons from '@expo/vector-icons/Ionicons';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';

import { Dialog } from '@/components/ui/Dialog';
import { listCollections, type Collection } from '@/features/collections/collectionsRepo';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// "Move to…": pick another collection for a saved request.
export function MoveRequestDialog({
  requestName,
  currentCollectionId,
  onMove,
  onClose,
}: {
  requestName: string;
  currentCollectionId: number;
  onMove: (collection: Collection) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const [collections, setCollections] = useState<Collection[] | null>(null);

  useEffect(() => {
    let active = true;
    listCollections(db)
      .then((list) => active && setCollections(list.filter((c) => c.id !== currentCollectionId)))
      .catch(() => active && setCollections([]));
    return () => {
      active = false;
    };
  }, [db, currentCollectionId]);

  return (
    <Dialog title={`Move "${requestName}" to`} onClose={onClose}>
      {collections === null ? (
        <Text style={styles.muted}>Loading…</Text>
      ) : collections.length === 0 ? (
        <Text style={styles.muted}>
          No other collections yet. Create one in the Collections tab first.
        </Text>
      ) : (
        <ScrollView style={styles.list}>
          {collections.map((collection) => (
            <Pressable
              key={collection.id}
              onPress={() => onMove(collection)}
              accessibilityRole="button"
              accessibilityLabel={`Move to ${collection.name}`}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <Ionicons name="folder-outline" size={20} color={colors.primary} />
              <Text style={styles.name} numberOfLines={1}>
                {collection.name}
              </Text>
              <Text style={styles.muted}>{collection.requestCount}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { maxHeight: 300 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: { opacity: 0.6 },
  name: { flex: 1, color: colors.text, fontSize: fontSize.md },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
}));
