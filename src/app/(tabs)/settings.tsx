import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';

import { BackupSection } from '@/components/backup/BackupSection';
import { Chip } from '@/components/ui/Chip';
import { useEnvironmentStore } from '@/store/environmentStore';
import {
  HISTORY_RETENTION_DAYS,
  THEME_PREFERENCES,
  TIMEOUT_OPTIONS_MS,
  useSettingsStore,
  type HistoryRetentionDays,
  type ThemePreference,
} from '@/store/settingsStore';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

const SOURCE_URL = 'https://github.com/Agam00/Pocket-API';
// Read from app.json at runtime, so the screen never shows a stale hard-coded version.
const APP_VERSION = Constants.expoConfig?.version ?? '?';

function retentionLabel(days: HistoryRetentionDays): string {
  return days === 0 ? 'Forever' : `${days} days`;
}

const THEME_LABELS: Record<ThemePreference, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

export default function SettingsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.label}>Request timeout</Text>
        <Text style={styles.help}>Give up if the server doesn&apos;t answer within this time.</Text>
        <View style={styles.options}>
          {TIMEOUT_OPTIONS_MS.map((ms) => (
            <Chip
              key={ms}
              label={`${ms / 1000} s`}
              selected={ms === timeoutMs}
              onPress={() => setTimeoutMs(ms)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Keep history</Text>
        <Text style={styles.help}>Older requests are deleted automatically.</Text>
        <View style={styles.options}>
          {HISTORY_RETENTION_DAYS.map((days) => (
            <Chip
              key={days}
              label={retentionLabel(days)}
              selected={days === retentionDays}
              onPress={() => setRetentionDays(days)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Protect secrets from screenshots</Text>
        <Text style={styles.help}>
          Screens that show secrets come out black in screenshots, screen recordings and the app
          switcher.
        </Text>
        <View style={styles.options}>
          <Chip label="On" selected={protectSecrets} onPress={() => setProtectSecrets(true)} />
          <Chip label="Off" selected={!protectSecrets} onPress={() => setProtectSecrets(false)} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Appearance</Text>
        <Text style={styles.help}>System follows your phone&apos;s light/dark setting.</Text>
        <View style={styles.options}>
          {THEME_PREFERENCES.map((preference) => (
            <Chip
              key={preference}
              label={THEME_LABELS[preference]}
              selected={preference === themePreference}
              onPress={() => setThemePreference(preference)}
            />
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/environments')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
      >
        <Ionicons name="globe-outline" size={22} color={colors.primary} />
        <View style={styles.linkText}>
          <Text style={styles.label}>Environments</Text>
          <Text style={styles.help}>
            {activeEnvironment ? `Active: ${activeEnvironment}` : 'Variables like {{baseUrl}}'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>

      <BackupSection />

      <View style={styles.section}>
        <Text style={styles.label}>About</Text>
        <Text style={styles.help}>
          Pocket API {APP_VERSION}: a lightweight API client for your phone. Your requests, history
          and environments stay on this device; secrets are encrypted.
        </Text>
      </View>

      <Pressable
        onPress={() => Linking.openURL(SOURCE_URL)}
        accessibilityRole="link"
        accessibilityLabel="Source code on GitHub"
        style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
      >
        <Ionicons name="logo-github" size={22} color={colors.primary} />
        <View style={styles.linkText}>
          <Text style={styles.label}>Source code</Text>
          <Text style={styles.help}>github.com/Agam00/Pocket-API</Text>
        </View>
        <Ionicons name="open-outline" size={18} color={colors.textMuted} />
      </Pressable>
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  help: { color: colors.textMuted, fontSize: fontSize.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  linkText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
}));
