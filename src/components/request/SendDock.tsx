import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { useRequestStore } from '@/store/requestStore';
import { spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type SendDockProps = { loading: boolean; onSend: () => void; onCancel: () => void };

// The design's "thumb dock": a full-width Send button pinned at the bottom, right above the tab
// bar, where the thumb already is. Its own component so only IT re-renders while you type.
export function SendDock({ loading, onSend, onCancel }: SendDockProps) {
  const styles = useStyles();
  const method = useRequestStore((state) => state.method);
  const hasUrl = useRequestStore((state) => state.url.trim() !== '');

  return (
    <View style={styles.dock}>
      {loading ? (
        <Button title="Cancel Request" icon="close" variant="danger" onPress={onCancel} fullWidth />
      ) : (
        <Button
          title={hasUrl ? 'Send Request' : 'Enter URL to Send'}
          icon="send"
          onPress={onSend}
          disabled={!hasUrl}
          fullWidth
          // The E2E tests (and screen readers) find it by this label.
          accessibilityLabel={`Send ${method} request`}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  dock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
}));
