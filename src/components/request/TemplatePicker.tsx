import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { REQUEST_TEMPLATES } from '@/features/templates/templates';
import { useRequestStore } from '@/store/requestStore';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// "Start from a template" chips. Only shown while the request is empty (no URL yet), so it
// never gets in the way once you're working on something.
export function TemplatePicker() {
  const styles = useStyles();
  const isEmpty = useRequestStore((state) => state.url.trim() === '');
  if (!isEmpty) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Start from a template</Text>
      {/* Wrapping pills (design): every template is visible at once, no sideways scrolling. */}
      <View style={styles.row}>
        {/* Or start from a request someone shows you as a QR code (F23). */}
        <Chip
          label="Scan QR code"
          icon="qr-code-scanner"
          variant="outline"
          selected={false}
          onPress={() => router.push('/scan-qr')}
        />
        {REQUEST_TEMPLATES.map((template) => (
          <Chip
            key={template.id}
            label={template.label}
            variant="outline"
            selected={false}
            // A template is a NEW request: no origin, so Save offers "save as new".
            onPress={() => useRequestStore.getState().loadRequest(template.build())}
          />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.sm },
  label: { ...type.labelLg, color: colors.onSurfaceVariant },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
