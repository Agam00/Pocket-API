import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { shareJsonFile, pickJsonFile } from '@/features/backup/backupFile';
import {
  backupFileName,
  createBackup,
  parseBackup,
  summarize,
  type BackupSummary,
} from '@/features/backup/backupFormat';
import { exportAll, importBackup } from '@/features/backup/backupRepo';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

export function describeSummary(s: BackupSummary): string {
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  return `${plural(s.collections, 'collection')} (${plural(s.requests, 'request')}) and ${plural(s.environments, 'environment')}`;
}

// Settings → Backup: save everything to a file, or import a file. Secrets are never included.
export function BackupSection() {
  const styles = useStyles();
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

  return (
    <View style={styles.section}>
      <Text style={styles.label}>Backup</Text>
      <Row
        icon="cloud-upload-outline"
        title="Back up to a file"
        subtitle="Collections and environments. Secrets are not included."
        onPress={handleBackUp}
        disabled={busy}
      />
      <Row
        icon="cloud-download-outline"
        title="Import from a file"
        subtitle="Adds to your data. Nothing is deleted."
        onPress={handleImport}
        disabled={busy}
      />
    </View>
  );
}

function Row({
  icon,
  title,
  subtitle,
  onPress,
  disabled,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.row, (pressed || disabled) && styles.pressed]}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.help}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  section: { gap: spacing.md },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pressed: { opacity: 0.6 },
  texts: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSize.md },
  help: { color: colors.textMuted, fontSize: fontSize.sm },
}));
