import type { ViewStyle } from 'react-native';

import { EDGE, radius, type Colors } from './tokens';

// The "chunky card" (playful UI): white card, soft 2px border, and a thicker bottom edge so it
// looks slightly raised. Spread it into a makeStyles entry: `card: { ...cardStyle(colors) }`.
export function cardStyle(colors: Colors): ViewStyle {
  return {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: EDGE,
    borderBottomColor: colors.borderStrong,
  };
}
