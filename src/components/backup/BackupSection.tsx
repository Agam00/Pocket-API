import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { shareJsonFile, pickJsonFile } from '@/features/backup/backupFile';
import {
  backupFileName,
  createBackup,
  parseBackup,
  summarize,
  type BackupSummary,
} from '@/features/backup/backupFormat';
import { exportAll, importBackup } from '@/features/backup/backupRepo';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

export function describeSummary(s: BackupSummary): string {
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  return `${plural(s.collections, 'collection')} (${plural(s.requests, 'request')}) and ${plural(s.environments, 'environment')}`;
}

// Settings → Backup: save everything to a file, or import a file. Secrets are never included.
export function BackupSection() {
  const db = useSQLiteContext();
  const [busy, setBusy] = useState(false);

  async function handleBackUp() {
    setBusy(true);
    try {
      const data = await exportAll(db);
      await shareJsonFile(backupFileName('backup'), JSON.stringify(createBackup(data), null, 2));
    } catch (error) {
      Alert.alert('Backup failed', error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    let json: string | null;
    try {
      json = await pickJsonFile();
    } catch (error) {
      return Alert.alert('Could not read the file', String(error));
    }
    if (json === null) return; // cancelled

    // Check the file BEFORE touching the database, and show what's in it.
    const parsed = parseBackup(json);
    if (!parsed.ok) return Alert.alert('Can’t import this file', parsed.error);

    Alert.alert(
      'Import backup?',
      `This adds ${describeSummary(summarize(parsed.data))}. Nothing you have now is deleted; ` +
        'names that already exist get "(imported)".',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: async () => {
            try {
              const counts = await importBackup(db, parsed.data);
              Alert.alert('Imported', `Added ${describeSummary(counts)}.`);
            } catch (error) {
              Alert.alert('Import failed', `Nothing was imported. ${String(error)}`);
            }
          },
        },
      ],
    );
  }

  // Design: a label and two soft pills side by side. Settings puts this inside its last card.
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.label}>Backup (never includes secrets)</Text>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            title="Back up to a file"
            icon="upload-file"
            variant="secondary"
            onPress={handleBackUp}
            disabled={busy}
            fullWidth
          />
        </View>
        <View style={styles.flex}>
          <Button
            title="Import from a file"
            icon="file-download"
            variant="secondary"
            onPress={handleImport}
            disabled={busy}
            fullWidth
          />
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  section: { gap: spacing.sm },
  label: { ...type.labelLg, color: colors.onSurface },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
}));
