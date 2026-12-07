import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { useEnvironmentStore } from '@/store/environmentStore';
import { TIMEOUT_OPTIONS_MS, useSettingsStore } from '@/store/settingsStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

const SOURCE_URL = 'https://github.com/Agam00/Pocket-API';
// Read from app.json at runtime, so the screen never shows a stale hard-coded version.
const APP_VERSION = Constants.expoConfig?.version ?? '?';

export default function SettingsScreen() {
  const timeoutMs = useSettingsStore((state) => state.timeoutMs);
  const setTimeoutMs = useSettingsStore((state) => state.setTimeoutMs);
  const activeEnvironment = useEnvironmentStore((state) => state.active?.name);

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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  help: { color: colors.textMuted, fontSize: fontSize.sm },
  options: { flexDirection: 'row', gap: spacing.sm },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  linkText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
});
