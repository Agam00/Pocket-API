import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';

import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState, LoadingState } from '@/components/ui/ScreenStates';
import { validateName } from '@/features/collections/collectionsRepo';
import {
  deleteEnvironment,
  getEnvironment,
  updateEnvironment,
  type Environment,
} from '@/features/environments/environmentsRepo';
import { deleteSecrets, loadSecrets, saveSecrets } from '@/features/environments/secretsRepo';
import { shareJsonFile } from '@/features/backup/backupFile';
import { backupFileName, createBackup } from '@/features/backup/backupFormat';
import { useProtectSecrets } from '@/hooks/useProtectSecrets';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { Character } from '@/components/ui/Character';
import { Card } from '@/components/ui/Card';
import type { KeyValue } from '@/types/http';

// Edit one environment: its name and its variables. Changes are kept in local state until
// you tap Save (so you can back out of a mistake).
export default function EnvironmentScreen() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const environmentId = Number(id);
  const db = useSQLiteContext();
  const headerHeight = useHeaderHeight();
  // This screen shows Secrets: block screenshots and screen recording while it's open.
  useProtectSecrets();

  // undefined = loading, null = not found
  const [loaded, setLoaded] = useState<Environment | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [variables, setVariables] = useState<KeyValue[]>([]);
  const [secrets, setSecrets] = useState<KeyValue[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getEnvironment(db, environmentId), loadSecrets(environmentId)])
      .then(([environment, savedSecrets]) => {
        if (!active) return;
        setLoaded(environment);
        if (environment) {
          setName(environment.name);
          setVariables(environment.variables);
          setSecrets(savedSecrets);
        }
      })
      .catch((err: unknown) => active && setError(String(err)));
    return () => {
      active = false;
    };
  }, [db, environmentId]);

  async function handleSave() {
    const problem = validateName(name);
    if (problem) return setError(`Name: ${problem}`);

    const saved = { name: name.trim(), variables };
    try {
      // Secrets first: if the secure store refuses, nothing is half-saved.
      await saveSecrets(environmentId, secrets);
      await updateEnvironment(db, environmentId, saved);
    } catch (err) {
      return setError(`Could not save: ${String(err)}`);
    }

    // If this is the active environment, refresh the variables the Request screen uses.
    if (useSettingsStore.getState().activeEnvironmentId === environmentId && loaded) {
      useEnvironmentStore.getState().setActive({ ...loaded, ...saved }, secrets);
    }
    router.back();
  }

  // Share THIS environment as a small backup file (same format, so "Import" reads it).
  // Only its normal variables: secrets never leave the phone.
  async function handleShare() {
    try {
      const backup = createBackup({
        collections: [],
        environments: [{ name: name.trim() || 'Environment', variables }],
      });
      await shareJsonFile(backupFileName('environment'), JSON.stringify(backup, null, 2));
    } catch (err) {
      setError(`Could not share: ${String(err)}`);
    }
  }

  function confirmDelete() {
    Alert.alert(
      `Delete "${name}"?`,
      'Requests that use its variables will need another environment.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEnvironment(db, environmentId);
            await deleteSecrets(environmentId).catch(() => {});
            if (useSettingsStore.getState().activeEnvironmentId === environmentId) {
              useSettingsStore.getState().setActiveEnvironmentId(null);
            }
            router.back();
          },
        },
      ],
    );
  }

  if (loaded === undefined) return <LoadingState />;
  if (loaded === null) {
    return (
      <EmptyState
        emoji="search"
        character="detective"
        title="Environment not found"
        subtitle="It may have been deleted."
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <Stack.Screen options={{ title: loaded.name }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card emoji="memo" title="Name">
          <Input
            value={name}
            onChangeText={(text) => {
              setName(text);
              setError(null);
            }}
            autoCapitalize="sentences"
            accessibilityLabel="Environment name"
          />
        </Card>

        <Card
          emoji="globe"
          title="Variables"
          subtitle="Use them in a request as {{name}}, e.g. {{baseUrl}}/users or a header Authorization: Bearer {{token}}."
        >
          <KeyValueEditor
            rows={variables}
            onChange={setVariables}
            keyPlaceholder="Variable"
            valuePlaceholder="Value"
            emptyText="No variables yet."
          />
        </Card>

        <Card emoji="key" title="Secrets 🔒">
          <Character
            who="ninja"
            size={64}
            says="I keep these hidden: encrypted on this phone, never in backups or screenshots."
          />
          <Text style={styles.help}>
            For tokens, passwords and API keys. Used exactly like variables ({'{{token}}'}), but
            encrypted on this phone and never written to the app database. History and collections
            keep only {'{{token}}'}, never the value.
          </Text>
          <KeyValueEditor
            rows={secrets}
            onChange={setSecrets}
            keyPlaceholder="Secret"
            valuePlaceholder="Value"
            emptyText="No secrets yet."
            secureValues
          />
        </Card>

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.actions}>
          <Button title="Delete" variant="secondary" onPress={confirmDelete} />
          <Button title="Share" variant="secondary" onPress={handleShare} />
          <Button title="Save" onPress={handleSave} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  help: { color: colors.textMuted, fontSize: fontSize.sm },
  error: { color: colors.danger, fontSize: fontSize.sm },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
}));
