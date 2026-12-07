import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { HistoryEntry } from '@/features/history/historyRepo';
import { statusColor } from '@/features/http/statusColor';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { METHOD_COLORS } from '@/types/http';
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

// One row:  GET  https://api.com/users
//                200 · 246 ms · 2 min ago
export function HistoryItem({ entry, onPress, onLongPress }: HistoryItemProps) {
  const styles = useStyles();
  const { colors } = useTheme();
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
      <Text style={[styles.method, { color: METHOD_COLORS[method] }]}>{method}</Text>
      <View style={styles.main}>
        <Text style={styles.url} numberOfLines={1}>
          {url}
        </Text>
        <View style={styles.meta}>
          {entry.status !== null ? (
            <Text style={[styles.status, { color: statusColor(entry.status) }]}>
              {entry.status}
            </Text>
          ) : (
            <Text style={[styles.status, { color: colors.danger }]}>
              {ERROR_LABELS[entry.errorKind ?? ''] ?? 'Failed'}
            </Text>
          )}
          {entry.durationMs !== null && (
            <Text style={styles.muted}>· {formatDuration(entry.durationMs)}</Text>
          )}
          <Text style={styles.muted}>· {formatTimeAgo(entry.createdAt)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  pressed: { backgroundColor: colors.surface },
  method: { width: 64, fontSize: fontSize.sm, fontWeight: '700' },
  main: { flex: 1, gap: 2 },
  url: { color: colors.text, fontSize: fontSize.md },
  meta: { flexDirection: 'row', gap: spacing.xs },
  status: { fontSize: fontSize.sm, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
}));
