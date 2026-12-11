import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';

import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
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
import { radius, spacing, type } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { Character } from '@/components/ui/Character';
import type { KeyValue } from '@/types/http';

// Edit one environment: its name and its variables. Changes are kept in local state until
// you tap Save (so you can back out of a mistake).
export default function EnvironmentScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const environmentId = Number(id);
  const db = useSQLiteContext();
  const protectSecrets = useSettingsStore((state) => state.protectSecrets);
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

  // Design 14 header: ← name, and a small chip when screenshots are blocked here.
  const header = (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader
        title={loaded?.name ?? 'Environment'}
        right={
          protectSecrets ? (
            <View style={styles.blocked} accessibilityLabel="Screenshots blocked on this screen">
              <MaterialIcons name="screenshot-monitor" size={14} color={colors.onSurfaceVariant} />
              <Text style={styles.blockedText}>Screenshots blocked</Text>
            </View>
          ) : null
        }
      />
    </>
  );

  if (loaded === undefined)
    return (
      <View style={styles.screen}>
        {header}
        <LoadingState />
      </View>
    );
  if (loaded === null) {
    return (
      <View style={styles.screen}>
        {header}
        <EmptyState
          emoji="search"
          character="detective"
          title="Environment not found"
          subtitle="It may have been deleted."
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      {header}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.group}>
            <Text style={styles.label}>Name</Text>
            <Input
              value={name}
              onChangeText={(text) => {
                setName(text);
                setError(null);
              }}
              autoCapitalize="sentences"
              accessibilityLabel="Environment name"
            />
          </View>

          <View style={styles.group}>
            <Text style={styles.label}>Variables ({'{{name}}'})</Text>
            <KeyValueEditor
              rows={variables}
              onChange={setVariables}
              keyPlaceholder="Variable"
              valuePlaceholder="Value"
              emptyText="No variables yet."
            />
          </View>

          <View style={styles.group}>
            <Character
              who="ninja"
              size={56}
              title="Secrets"
              says="Encrypted on this phone, never in backups or screenshots."
            />
            <Text style={styles.help}>
              For tokens, passwords and API keys. Use them like variables ({'{{token}}'}); History
              and collections keep only {'{{token}}'}, never the value.
            </Text>
            <KeyValueEditor
              rows={secrets}
              onChange={setSecrets}
              keyPlaceholder="Secret"
              valuePlaceholder="Value"
              emptyText="No secrets yet."
              secureValues
            />
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.actions}>
            <View style={styles.flex}>
              <Button title="Delete" variant="danger" onPress={confirmDelete} fullWidth />
            </View>
            <View style={styles.flex}>
              <Button title="Share" variant="secondary" onPress={handleShare} fullWidth />
            </View>
            <View style={styles.flex}>
              <Button title="Save" onPress={handleSave} fullWidth />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  card: { ...cardStyle(colors), borderRadius: radius.lg, padding: 14, gap: spacing.lg },
  group: { gap: spacing.sm },
  label: { ...type.labelLg, color: colors.onSurface },
  help: { ...type.bodySm, color: colors.onSurfaceVariant },
  error: { ...type.bodySm, color: colors.error },
  actions: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.xs },
  flex: { flex: 1 },
  blocked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainer,
  },
  blockedText: { ...type.labelSm, color: colors.onSurfaceVariant },
}));
