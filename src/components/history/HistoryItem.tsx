import { Pressable, Text, View } from 'react-native';

import type { HistoryEntry } from '@/features/history/historyRepo';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { cardStyle } from '@/theme/styles';
import { MethodPill, StatusBadge } from '@/components/ui/Pills';
import { formatDuration, formatTimeAgo } from '@/utils/format';

const ERROR_LABELS: Record<string, string> = {
  timeout: 'Timed out',
  network: 'Network error',
};

type HistoryItemProps = {
  entry: HistoryEntry;
  onPress: (entry: HistoryEntry) => void;
  onLongPress: (entry: HistoryEntry) => void;
};

// One card (design 12):  [GET] [200 OK]            142 ms • 5m ago
//                         https://api.pocket.dev/users/42
export function HistoryItem({ entry, onPress, onLongPress }: HistoryItemProps) {
  const styles = useStyles();
  const { method, url } = entry.request;

  return (
    <Pressable
      onPress={() => onPress(entry)}
      onLongPress={() => onLongPress(entry)}
      accessibilityRole="button"
      accessibilityLabel={`${method} ${url}`}
      accessibilityHint="Opens this request. Long press to delete."
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={styles.pills}>
          <MethodPill method={method} small />
          <StatusBadge
            status={entry.status}
            label={
              entry.status === null ? (ERROR_LABELS[entry.errorKind ?? ''] ?? 'Failed') : undefined
            }
            small
          />
        </View>
        <Text style={styles.meta}>
          {entry.durationMs !== null ? `${formatDuration(entry.durationMs)} • ` : ''}
          {formatTimeAgo(entry.createdAt)}
        </Text>
      </View>
      <Text style={styles.url} numberOfLines={1}>
        {url}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { ...cardStyle(colors), gap: 6, marginBottom: 10, padding: spacing.md },
  pressed: { opacity: 0.8 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pills: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  meta: { ...type.monoSm, color: colors.onSurfaceVariant },
  url: { ...type.monoSm, color: colors.onSurface },
}));
