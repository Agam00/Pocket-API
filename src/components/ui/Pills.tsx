import { Text, View } from 'react-native';

import { statusColor } from '@/features/http/statusColor';
import { fills, fonts, radius } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { METHOD_COLORS, type HttpMethod } from '@/types/http';

// Solid, bright pills with white bold text (playful UI). Color never stands alone: the
// method / status is always written too, so color-blind users lose nothing.

export function MethodPill({ method, small = false }: { method: HttpMethod; small?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.pill, small && styles.small, { backgroundColor: METHOD_COLORS[method] }]}>
      <Text style={[styles.text, small && styles.smallText]}>{method}</Text>
    </View>
  );
}

// "200 OK", "404", or an error label ("Timed out") when there was no response.
export function StatusBadge({
  status,
  label,
  small = false,
}: {
  status: number | null;
  label?: string;
  small?: boolean;
}) {
  const styles = useStyles();
  const color = status === null ? fills.coral : statusColor(status);
  const text = label ?? (status === null ? 'Failed' : String(status));
  return (
    <View style={[styles.pill, small && styles.small, { backgroundColor: color }]}>
      <Text style={[styles.text, small && styles.smallText]}>{text}</Text>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderBottomWidth: 2,
    borderColor: 'rgba(0,0,0,0.18)', // a darker edge for any color
  },
  small: { paddingHorizontal: 8, paddingVertical: 2 },
  text: { color: '#FFFFFF', fontFamily: fonts.black, fontSize: 12, letterSpacing: 0.4 },
  smallText: { fontSize: 11 },
}));
