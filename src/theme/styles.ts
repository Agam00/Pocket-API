import type { ViewStyle } from 'react-native';

import { radius, type Colors } from './tokens';

// The design's card: white surface, 1 px warm border, 12 px corners. Spread it into a style:
// `card: { ...cardStyle(colors), padding: 12 }`.
export function cardStyle(colors: Colors): ViewStyle {
  return {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  };
}
