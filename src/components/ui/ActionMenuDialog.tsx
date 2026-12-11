import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, View } from 'react-native';

import type { IconName } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

export type MenuAction = {
  label: string;
  icon: IconName;
  onPress: () => void;
  destructive?: boolean; // shown in red (e.g. Delete)
};

// A grid of action tiles in a sheet, like a long-press menu (design: 2 columns, Delete in red).
// (Android's Alert can show at most 3 buttons, so a real menu needs its own component.)
export function ActionMenuDialog({
  title,
  actions,
  onClose,
}: {
  title: string;
  actions: MenuAction[];
  onClose: () => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Dialog title={title} onClose={onClose}>
      <View style={styles.grid}>
        {actions.map((action) => {
          const color = action.destructive ? colors.onErrorContainer : colors.onSurface;
          return (
            <Pressable
              key={action.label}
              onPress={() => {
                onClose(); // close first, so the next dialog (rename, move...) can open
                action.onPress();
              }}
              accessibilityRole="menuitem"
              style={({ pressed }) => [
                styles.item,
                action.destructive && styles.destructive,
                pressed && styles.pressed,
              ]}
            >
              <MaterialIcons name={action.icon} size={20} color={color} />
              <Text style={[styles.label, { color }]}>{action.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  item: {
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  destructive: { backgroundColor: colors.errorContainer, borderColor: colors.errorContainer },
  pressed: { opacity: 0.7 },
  label: { ...type.labelLg },
}));
