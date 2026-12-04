import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { TIMEOUT_OPTIONS_MS, useSettingsStore } from '@/store/settingsStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

export default function SettingsScreen() {
  const timeoutMs = useSettingsStore((state) => state.timeoutMs);
  const setTimeoutMs = useSettingsStore((state) => state.setTimeoutMs);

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

      <Text style={styles.more}>Theme, environments and app lock come in later phases.</Text>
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
  more: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
});
