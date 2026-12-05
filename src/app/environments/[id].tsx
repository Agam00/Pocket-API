import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { colors, fontSize, spacing } from '@/theme/tokens';
import type { KeyValue } from '@/types/http';

// Edit one environment: its name and its variables. Changes are kept in local state until
// you tap Save (so you can back out of a mistake).
export default function EnvironmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const environmentId = Number(id);
  const db = useSQLiteContext();
  const headerHeight = useHeaderHeight();

  // undefined = loading, null = not found
  const [loaded, setLoaded] = useState<Environment | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [variables, setVariables] = useState<KeyValue[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getEnvironment(db, environmentId)
      .then((environment) => {
        if (!active) return;
        setLoaded(environment);
        if (environment) {
          setName(environment.name);
          setVariables(environment.variables);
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
    await updateEnvironment(db, environmentId, saved);

    // If this is the active environment, refresh the variables the Request screen uses.
    if (useSettingsStore.getState().activeEnvironmentId === environmentId && loaded) {
      useEnvironmentStore.getState().setActive({ ...loaded, ...saved });
    }
    router.back();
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
        icon="alert-circle-outline"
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

        <Text style={styles.label}>Variables</Text>
        <Text style={styles.help}>
          Use them in a request as {'{{name}}'}, e.g. {'{{baseUrl}}/users'} or a header{' '}
          {'Authorization: Bearer {{token}}'}.
        </Text>
        <KeyValueEditor
          rows={variables}
          onChange={setVariables}
          keyPlaceholder="Variable"
          valuePlaceholder="Value"
          emptyText="No variables yet."
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.actions}>
          <Button title="Delete" variant="secondary" onPress={confirmDelete} />
          <Button title="Save" onPress={handleSave} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  help: { color: colors.textMuted, fontSize: fontSize.sm },
  error: { color: colors.danger, fontSize: fontSize.sm },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
});
