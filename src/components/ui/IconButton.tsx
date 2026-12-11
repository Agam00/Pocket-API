import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable } from 'react-native';

import { radius, TOUCH } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

import type { IconName } from './Button';

// The design's round 48 px icon button (beige circle, dark icon). Always give it a label:
// an icon alone means nothing to a screen reader.
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  plain = false,
}: {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  plain?: boolean; // no beige circle (e.g. a back arrow in a header)
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, plain && styles.plain, pressed && styles.pressed]}
    >
      <MaterialIcons name={icon} size={plain ? 24 : 20} color={colors.onSurface} />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  button: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  plain: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.7 },
}));
