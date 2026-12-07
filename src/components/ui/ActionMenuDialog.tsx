import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Dialog } from '@/components/ui/Dialog';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

export type MenuAction = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  destructive?: boolean; // shown in red (e.g. Delete)
};

// A list of actions in a dialog, like a long-press menu.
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
      <View>
        {actions.map((action) => {
          const color = action.destructive ? colors.danger : colors.text;
          return (
            <Pressable
              key={action.label}
              onPress={() => {
                onClose(); // close first, so the next dialog (rename, move...) can open
                action.onPress();
              }}
              accessibilityRole="menuitem"
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <Ionicons name={action.icon} size={20} color={color} />
              <Text style={[styles.label, { color }]}>{action.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: { opacity: 0.6 },
  label: { fontSize: fontSize.md },
}));
