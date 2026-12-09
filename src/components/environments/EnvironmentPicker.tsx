import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { listEnvironments, type Environment } from '@/features/environments/environmentsRepo';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { Emoji } from '@/components/ui/Emoji';
import { makeStyles, useTheme } from '@/theme/useTheme';

// "🌐 Dev ▾" on the Request screen. Tap → choose which environment's variables to use.
export function EnvironmentPicker() {
  const styles = useStyles();
  const { colors } = useTheme();
  const activeName = useEnvironmentStore((state) => state.active?.name);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Environment: ${activeName ?? 'none'}. Change environment`}
        style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
      >
        <Emoji name="globe" size={20} />
        <Text style={[styles.pillText, !activeName && styles.muted]}>
          {activeName ?? 'No environment'}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
      </Pressable>
      {open && <EnvironmentDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function EnvironmentDialog({ onClose }: { onClose: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const db = useSQLiteContext();
  const activeId = useSettingsStore((state) => state.activeEnvironmentId);
  const [environments, setEnvironments] = useState<Environment[] | null>(null);

  useEffect(() => {
    let active = true;
    listEnvironments(db)
      .then((list) => active && setEnvironments(list))
      .catch(() => active && setEnvironments([]));
    return () => {
      active = false;
    };
  }, [db]);

  function choose(id: number | null) {
    useSettingsStore.getState().setActiveEnvironmentId(id);
    onClose();
  }

  const options: { id: number | null; name: string }[] = [
    { id: null, name: 'No environment' },
    ...(environments ?? []),
  ];

  return (
    <Dialog title="Environment" onClose={onClose}>
      {environments === null ? (
        <Text style={styles.muted}>Loading…</Text>
      ) : (
        <ScrollView style={styles.list}>
          {options.map((option) => {
            const selected = option.id === activeId;
            return (
              <Pressable
                key={option.id ?? 'none'}
                onPress={() => choose(option.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selected ? colors.primary : colors.textMuted}
                />
                <Text style={styles.optionText}>{option.name}</Text>
              </Pressable>
            );
          })}
          {environments.length === 0 && (
            <Text style={styles.hint}>
              No environments yet. Create one to reuse values like {'{{baseUrl}}'} and {'{{token}}'}
              .
            </Text>
          )}
        </ScrollView>
      )}
      <View style={styles.actions}>
        <Button
          title="Manage environments"
          variant="secondary"
          onPress={() => {
            onClose();
            router.push('/environments');
          }}
        />
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: colors.borderStrong,
  },
  pressed: { opacity: 0.7 },
  pillText: { color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.semibold },
  muted: { color: colors.textMuted },
  list: { maxHeight: 280 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  optionText: { color: colors.text, fontSize: fontSize.md },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: spacing.sm },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
}));
