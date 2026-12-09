import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Emoji, type EmojiName } from '@/components/ui/Emoji';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { Character, type CharacterName } from '@/components/ui/Character';
import { makeStyles, useTheme } from '@/theme/useTheme';

// The full-screen states every data screen needs: loading, error, empty.

export function LoadingState() {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.center}>
      <Emoji name="plug" size={88} />
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.subtitle}>{message}</Text>
      <Button title="Try again" onPress={onRetry} />
    </View>
  );
}

type EmptyStateProps = {
  emoji: EmojiName; // a big 3D emoji makes an empty screen friendly instead of blank
  character?: CharacterName; // ...or one of the cast (shown instead of the emoji)
  title: string;
  subtitle: string;
  action?: ReactNode;
};

export function EmptyState({ emoji, character, title, subtitle, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.center}>
      {character ? <Character who={character} size={120} /> : <Emoji name={emoji} size={96} />}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {action}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.semibold,
    textAlign: 'center',
  },
  subtitle: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
}));
