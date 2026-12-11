import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

type DialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// A bottom sheet (playful UI): a card that rises from the bottom over a dimmed background,
// with a small "handle" bar on top. Mount it only while it should be open:
// {open && <Dialog ... />}, so its inputs start fresh every time.
export function Dialog({ title, onClose, children }: DialogProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  // Keep the content above Android's gesture/navigation bar.
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose} // Android back button
      statusBarTranslucent
    >
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        {/* Tapping the dim area closes the dialog. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
        />
        <View
          style={[styles.card, { paddingBottom: spacing.lg + bottom }]}
          accessibilityViewIsModal
        >
          <View style={styles.handle} />
          {/* Title + ✕ (design): there's always a visible way out, not only the back button. */}
          <View style={styles.titleRow}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <MaterialIcons name="close" size={24} color={colors.onSurfaceVariant} />
            </Pressable>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end', // the sheet sits at the bottom, where the thumb is
    backgroundColor: 'rgba(0, 0, 0, 0.45)', // dims whatever is behind, in both themes
  },
  // The design's sheet: white, thin warm border, rounded top, 16 px padding.
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.outlineVariant,
    padding: spacing.lg,
    gap: spacing.md,
    maxHeight: '90%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.outlineVariant,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flex: 1, ...type.headlineMd, color: colors.onSurface },
  close: {
    width: TOUCH,
    height: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
  },
  pressed: { opacity: 0.6 },
}));
