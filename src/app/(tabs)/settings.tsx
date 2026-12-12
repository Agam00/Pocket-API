import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackupSection } from '@/components/backup/BackupSection';
import { useEnvironmentStore } from '@/store/environmentStore';
import {
  HISTORY_RETENTION_DAYS,
  THEME_PREFERENCES,
  TIMEOUT_OPTIONS_MS,
  useSettingsStore,
  type HistoryRetentionDays,
  type ThemePreference,
} from '@/store/settingsStore';
import { cardStyle } from '@/theme/styles';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

const SOURCE_URL = 'https://github.com/Agam00/Pocket-API';
// Read from app.json at runtime, so the screen never shows a stale hard-coded version.
const APP_VERSION = Constants.expoConfig?.version ?? '?';

function retentionLabel(days: HistoryRetentionDays): string {
  return days === 0 ? 'Forever' : `${days} d`;
}

const THEME_LABELS: Record<ThemePreference, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

// Settings (design 13): a big title, the Environments link, then 3 grouped cards.
export default function SettingsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const timeoutMs = useSettingsStore((state) => state.timeoutMs);
  const setTimeoutMs = useSettingsStore((state) => state.setTimeoutMs);
  const activeEnvironment = useEnvironmentStore((state) => state.active?.name);
  const themePreference = useSettingsStore((state) => state.themePreference);
  const setThemePreference = useSettingsStore((state) => state.setThemePreference);
  const retentionDays = useSettingsStore((state) => state.historyRetentionDays);
  const setRetentionDays = useSettingsStore((state) => state.setHistoryRetentionDays);
  const protectSecrets = useSettingsStore((state) => state.protectSecrets);
  const setProtectSecrets = useSettingsStore((state) => state.setProtectSecrets);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: top + spacing.lg }]}
    >
      <Text style={styles.title} accessibilityRole="header">
        Settings
      </Text>

      <Pressable
        onPress={() => router.push('/environments')}
        accessibilityRole="button"
        accessibilityLabel="Environments"
        style={({ pressed }) => [styles.card, styles.linkCard, pressed && styles.pressed]}
      >
        <MaterialIcons name="public" size={24} color={colors.secondary} />
        <View style={styles.flex}>
          <Text style={styles.rowTitle}>Environments</Text>
          <Text style={styles.active}>
            {activeEnvironment ? `Active: ${activeEnvironment}` : 'Variables like {{baseUrl}}'}
          </Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color={colors.onSurfaceVariant} />
      </Pressable>

      {/* Request & History */}
      <View style={styles.card}>
        <Options
          label="Request timeout"
          options={TIMEOUT_OPTIONS_MS.map((ms) => ({ value: ms, label: `${ms / 1000} s` }))}
          value={timeoutMs}
          onChange={setTimeoutMs}
        />
        <Options
          label="Keep history"
          small
          options={HISTORY_RETENTION_DAYS.map((days) => ({
            value: days,
            label: retentionLabel(days),
            accessibilityLabel: days === 0 ? 'Forever' : `${days} days`,
          }))}
          value={retentionDays}
          onChange={setRetentionDays}
        />
      </View>

      {/* Privacy & Appearance */}
      <View style={styles.card}>
        <Pressable
          onPress={() => setProtectSecrets(!protectSecrets)}
          accessibilityRole="switch"
          accessibilityLabel="Protect secrets from screenshots"
          testID="protect-secrets" // E2E: the row's inner text matches the label too
          accessibilityState={{ checked: protectSecrets }}
          style={styles.toggleRow}
        >
          <View style={styles.flex}>
            <Text style={styles.rowTitle}>Protect secrets from screenshots</Text>
            <Text style={styles.help}>
              Secret screens come out black in screenshots and the app switcher
            </Text>
          </View>
          <MaterialIcons
            name={protectSecrets ? 'check-box' : 'check-box-outline-blank'}
            size={26}
            color={protectSecrets ? colors.primary : colors.outline}
          />
        </Pressable>
        <Options
          label="Appearance"
          options={THEME_PREFERENCES.map((p) => ({ value: p, label: THEME_LABELS[p] }))}
          value={themePreference}
          onChange={setThemePreference}
        />
      </View>

      {/* Backup & About */}
      <View style={styles.card}>
        <BackupSection />
        <View style={styles.about}>
          <Text style={styles.aboutText}>Pocket API v{APP_VERSION} • Offline-first</Text>
          <Pressable
            onPress={() => Linking.openURL(SOURCE_URL)}
            accessibilityRole="link"
            accessibilityLabel="Source code on GitHub"
            style={({ pressed }) => [styles.sourceLink, pressed && styles.pressed]}
          >
            <Text style={styles.sourceText}>Source code</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

// A label and a row of equal-width pills; the selected one is solid primary.
function Options<T extends number | string>({
  label,
  options,
  value,
  onChange,
  small = false,
}: {
  label: string;
  options: { value: T; label: string; accessibilityLabel?: string }[];
  value: T;
  onChange: (value: T) => void;
  small?: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.pills, small && styles.pillsTight]}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityLabel={option.accessibilityLabel ?? option.label}
              accessibilityState={{ selected }}
              style={[styles.pill, selected && styles.pillOn]}
            >
              <Text
                style={[
                  small ? styles.pillTextSmall : styles.pillText,
                  selected && styles.pillTextOn,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
  title: { ...type.headlineLg, color: colors.onSurface, marginBottom: spacing.xs },
  card: { ...cardStyle(colors), padding: spacing.lg, gap: spacing.lg },
  linkCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  rowTitle: { ...type.titleMd, color: colors.onSurface },
  active: { ...type.bodySm, color: colors.secondary },
  help: { ...type.bodySm, color: colors.onSurfaceVariant },
  group: { gap: 6 },
  label: { ...type.labelLg, color: colors.onSurface },
  pills: { flexDirection: 'row', gap: 6 },
  pillsTight: { gap: 4 },
  pill: {
    flex: 1,
    minHeight: TOUCH,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  pillOn: { backgroundColor: colors.primary },
  pillText: { ...type.labelLg, color: colors.onSurfaceVariant },
  pillTextSmall: { ...type.labelSm, color: colors.onSurfaceVariant },
  pillTextOn: { color: colors.onPrimary },
  toggleRow: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  about: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  aboutText: { ...type.bodySm, color: colors.onSurface },
  sourceLink: { minHeight: TOUCH, paddingHorizontal: spacing.md, justifyContent: 'center' },
  sourceText: { ...type.labelLg, color: colors.primary },
  pressed: { opacity: 0.7 },
}));
