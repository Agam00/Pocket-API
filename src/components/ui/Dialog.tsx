import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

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
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.55)', // dims whatever is behind, in both themes
  },
  card: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg + 8,
    borderTopRightRadius: radius.lg + 8,
    padding: spacing.lg,
    gap: spacing.md,
    maxHeight: '90%',
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.borderStrong,
  },
  title: { color: colors.text, fontSize: fontSize.lg, fontFamily: fonts.bold },
}));
