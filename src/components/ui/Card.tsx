import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cardStyle } from '@/theme/styles';
import { fontSize, fonts, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

import { Emoji, type EmojiName } from './Emoji';

type CardProps = {
  emoji?: EmojiName;
  title?: string;
  subtitle?: string;
  children?: ReactNode;
};

// A chunky white card (playful UI) with an optional 3D emoji + title header.
//   <Card emoji="palette" title="Appearance" subtitle="...">…chips…</Card>
export function Card({ emoji, title, subtitle, children }: CardProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      {(emoji || title) && (
        <View style={styles.header}>
          {emoji && <Emoji name={emoji} size={36} />}
          <View style={styles.headerText}>
            {title && (
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
            )}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { ...cardStyle(colors), padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSize.md + 1, fontFamily: fonts.bold },
  subtitle: { color: colors.textMuted, fontSize: fontSize.sm },
}));
