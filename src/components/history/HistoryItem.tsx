import { Pressable, Text, View } from 'react-native';

import type { HistoryEntry } from '@/features/history/historyRepo';
import { fonts, fontSize, spacing } from '@/theme/tokens';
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

// One card:  [GET]  https://api.com/users        [200]
//                   246 ms · 2 min ago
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
      <MethodPill method={method} small />
      <View style={styles.main}>
        <Text style={styles.url} numberOfLines={1}>
          {url}
        </Text>
        <Text style={styles.muted}>
          {entry.durationMs !== null ? `${formatDuration(entry.durationMs)} · ` : ''}
          {formatTimeAgo(entry.createdAt)}
        </Text>
      </View>
      <StatusBadge
        status={entry.status}
        label={
          entry.status === null ? (ERROR_LABELS[entry.errorKind ?? ''] ?? 'Failed') : undefined
        }
        small
      />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  // A chunky card per row (playful UI), with space around it.
  row: {
    ...cardStyle(colors),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: { backgroundColor: colors.surface },
  main: { flex: 1, gap: 2 },
  url: { color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.mono },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
}));
