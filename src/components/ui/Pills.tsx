import { Text, View } from 'react-native';

import type { Colors } from '@/theme/tokens';
import { radius, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { METHOD_COLORS, type HttpMethod } from '@/types/http';

// Color never stands alone: the method / status is always written too.

// Solid pill, white monospace text: GET POST PUT…
export function MethodPill({ method }: { method: HttpMethod; small?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.pill, { backgroundColor: METHOD_COLORS[method] }]}>
      <Text style={[styles.mono, styles.onSolid]}>{method}</Text>
    </View>
  );
}

// Soft tinted pill: "200 OK" on green, "404" on amber, "Timed out" on red…
function statusTint(colors: Colors, status: number | null): { bg: string; fg: string } {
  if (status === null || status >= 500)
    return { bg: colors.errorContainer, fg: colors.onErrorContainer };
  if (status >= 400)
    return { bg: colors.statusWarningContainer, fg: colors.onStatusWarningContainer };
  if (status >= 300) return { bg: colors.statusInfoContainer, fg: colors.onStatusInfoContainer };
  if (status >= 200)
    return { bg: colors.statusSuccessContainer, fg: colors.onStatusSuccessContainer };
  return { bg: colors.surfaceContainerHigh, fg: colors.onSurfaceVariant };
}

export function StatusBadge({
  status,
  label,
}: {
  status: number | null;
  label?: string;
  small?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { bg, fg } = statusTint(colors, status);
  const text = label ?? (status === null ? 'Failed' : String(status));
  // Numbers in mono (like the design); words ("Timed out") in the label font.
  const isWords = /[a-z]/i.test(text) && !/^\d/.test(text);
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[isWords ? styles.label : styles.mono, { color: fg }]}>{text}</Text>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  mono: { ...type.monoSm },
  label: { ...type.labelSm, lineHeight: 18 },
  onSolid: { color: '#FFFFFF' }, // method fills are dark in both themes
}));
