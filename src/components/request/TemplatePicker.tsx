import { ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { REQUEST_TEMPLATES } from '@/features/templates/templates';
import { useRequestStore } from '@/store/requestStore';
import { fontSize, spacing } from '@/theme/tokens';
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {REQUEST_TEMPLATES.map((template) => (
            <Chip
              key={template.id}
              label={template.label}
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
