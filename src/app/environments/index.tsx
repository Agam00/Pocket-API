import { FlashList } from '@shopify/flash-list';
import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/ScreenStates';
import { TextPromptDialog } from '@/components/ui/TextPromptDialog';
import {
  createEnvironment,
  listEnvironments,
  type Environment,
} from '@/features/environments/environmentsRepo';
import { useFocusData } from '@/hooks/useFocusData';
import { useSettingsStore } from '@/store/settingsStore';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { cardStyle } from '@/theme/styles';
import { createKeyValue } from '@/types/http';

// A new environment starts with the variable almost everyone needs.
const STARTER_VARIABLES = () => [{ ...createKeyValue(), key: 'baseUrl', value: 'https://' }];

export default function EnvironmentsScreen() {
  const styles = useStyles();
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

  // Design 14 header: ← Environments, and a small "+ New" on the right.
  const header = (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader
        title="Environments"
        right={<Button title="+ New" onPress={() => setCreating(true)} />}
      />
    </>
  );
  const dialog = creating && (
    <TextPromptDialog
      title="New environment"
      placeholder="e.g. Dev, Production"
      confirmLabel="Create"
      onConfirm={handleCreate}
      onClose={() => setCreating(false)}
    />
  );

  if (error)
    return (
      <View style={styles.screen}>
        {header}
        <ErrorState message={error} onRetry={reload} />
      </View>
    );
  if (environments === null)
    return (
      <View style={styles.screen}>
        {header}
        <LoadingState />
      </View>
    );

  if (environments.length === 0) {
    return (
      <View style={styles.screen}>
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
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {header}
      <FlashList
        data={environments}
        keyExtractor={(environment) => String(environment.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isActive = item.id === activeId;
          const count = item.variables.filter((v) => v.key.trim() !== '').length;
          return (
            // Tap the card to make it the active environment (tap again to turn it off);
            // "Edit" opens its variables.
            <View style={[styles.row, isActive && styles.rowActive]}>
              <Pressable
                onPress={() => setActiveId(isActive ? null : item.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
                accessibilityLabel={`Use ${item.name}`}
                style={({ pressed }) => [styles.main, pressed && styles.pressed]}
              >
                <View style={styles.nameRow}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {isActive && (
                    <View style={styles.activePill}>
                      <Text style={styles.activeText}>Active</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.muted}>
                  {count} {count === 1 ? 'variable' : 'variables'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => openEnvironment(item)}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.name}`}
                style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
              >
                <Text style={styles.editText}>Edit</Text>
              </Pressable>
            </View>
          );
        }}
      />
      {dialog}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  // White card; the active one gets a teal border and an "Active" pill.
  row: {
    ...cardStyle(colors),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
  },
  rowActive: { borderColor: colors.secondary },
  main: { flex: 1, gap: 2, paddingVertical: spacing.md },
  pressed: { opacity: 0.6 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flexShrink: 1, ...type.titleMd, color: colors.onSurface },
  activePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
  },
  activeText: { ...type.labelSm, color: colors.onSecondaryContainer },
  muted: { ...type.bodySm, color: colors.onSurfaceVariant },
  edit: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  editText: { ...type.labelLg, color: colors.onSurface },
}));
