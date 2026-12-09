import Ionicons from '@expo/vector-icons/Ionicons';
import { FlashList } from '@shopify/flash-list';
import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { TextPromptDialog } from '@/components/ui/TextPromptDialog';
import {
  createEnvironment,
  listEnvironments,
  type Environment,
} from '@/features/environments/environmentsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useSettingsStore } from '@/store/settingsStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { createKeyValue } from '@/types/http';

// A new environment starts with the variable almost everyone needs.
const STARTER_VARIABLES = () => [{ ...createKeyValue(), key: 'baseUrl', value: 'https://' }];

export default function EnvironmentsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const fetchEnvironments = useCallback(() => listEnvironments(db), [db]);
  const { data: environments, error, reload } = useFocusData(fetchEnvironments);
  const activeId = useSettingsStore((state) => state.activeEnvironmentId);
  const setActiveId = useSettingsStore((state) => state.setActiveEnvironmentId);
  const [creating, setCreating] = useState(false);

  function openEnvironment(environment: Environment) {
    router.push({ pathname: '/environments/[id]', params: { id: String(environment.id) } });
  }

  async function handleCreate(name: string) {
    const id = await createEnvironment(db, name, STARTER_VARIABLES());
    // The first environment you create becomes the active one: that's almost always wanted.
    if (environments?.length === 0) setActiveId(id);
    router.push({ pathname: '/environments/[id]', params: { id: String(id) } });
  }

  const header = <Stack.Screen options={{ title: 'Environments' }} />;
  const dialog = creating && (
    <TextPromptDialog
      title="New environment"
      placeholder="e.g. Dev, Production"
      confirmLabel="Create"
      onConfirm={handleCreate}
      onClose={() => setCreating(false)}
    />
  );

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (environments === null) return <LoadingState />;

  if (environments.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          emoji="globe"
          character="coder"
          title="No environments yet"
          subtitle={
            'An environment is a set of variables, like {{baseUrl}} and {{token}}. ' +
            'Use them in any request, and switch between Dev and Production in one tap.'
          }
          action={<Button title="New environment" onPress={() => setCreating(true)} />}
        />
        {dialog}
      </>
    );
  }

  return (
    <View style={styles.screen}>
      {header}
      <FlashList
        data={environments}
        keyExtractor={(environment) => String(environment.id)}
        renderItem={({ item }) => {
          const isActive = item.id === activeId;
          const count = item.variables.filter((v) => v.key.trim() !== '').length;
          return (
            <View style={styles.row}>
              {/* The radio button makes it active; the rest of the row opens the editor. */}
              <Pressable
                onPress={() => setActiveId(isActive ? null : item.id)}
                hitSlop={10}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
                accessibilityLabel={`Use ${item.name}`}
              >
                <Ionicons
                  name={isActive ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={isActive ? colors.primary : colors.textMuted}
                />
              </Pressable>
              <Pressable
                onPress={() => openEnvironment(item)}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.name}`}
                style={({ pressed }) => [styles.main, pressed && styles.pressed]}
              >
                <View style={styles.texts}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.muted}>
                    {count} {count === 1 ? 'variable' : 'variables'}
                    {isActive ? ' · active' : ''}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          );
        }}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Button
              title="+ New environment"
              variant="secondary"
              onPress={() => setCreating(true)}
            />
          </View>
        }
      />
      {dialog}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  listHeader: { padding: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingRight: spacing.lg,
  },
  pressed: { opacity: 0.6 },
  texts: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: fontSize.md, fontFamily: fonts.semibold },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
}));
