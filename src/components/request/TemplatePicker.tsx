import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import type { EmojiName } from '@/components/ui/Emoji';
import { REQUEST_TEMPLATES } from '@/features/templates/templates';
import { useRequestStore } from '@/store/requestStore';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// A 3D emoji per template (a UI detail, so it lives here, not in the template data).
const TEMPLATE_EMOJI: Record<string, EmojiName> = {
  'get-json': 'memo',
  'query-params': 'search',
  'post-json': 'rocket',
  bearer: 'key',
  'form-login': 'lock',
  graphql: 'bolt',
};

// "Start from a template" chips. Only shown while the request is empty (no URL yet), so it
// never gets in the way once you're working on something.
export function TemplatePicker() {
  const styles = useStyles();
  const isEmpty = useRequestStore((state) => state.url.trim() === '');
  if (!isEmpty) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Start from a template</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {/* Or start from a request someone shows you as a QR code (F23). */}
          <Chip
            label="Scan QR code"
            emoji="camera"
            selected={false}
            onPress={() => router.push('/scan-qr')}
          />
          {REQUEST_TEMPLATES.map((template) => (
            <Chip
              key={template.id}
              label={template.label}
              emoji={TEMPLATE_EMOJI[template.id]}
              selected={false}
              // A template is a NEW request: no origin, so Save offers "save as new".
              onPress={() => useRequestStore.getState().loadRequest(template.build())}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.xs },
  label: { color: colors.textMuted, fontSize: fontSize.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
}));
