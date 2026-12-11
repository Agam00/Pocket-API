import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/ui/IconButton';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// The design's "contextual header" for pushed screens: ← back, a title (and an optional
// subtitle line), something on the right, and a thin line underneath.
// Screens using it hide the native header with <Stack.Screen options={{ headerShown: false }} />.
export function ScreenHeader({
  title,
  subtitle,
  right,
  backLabel = 'Back',
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  backLabel?: string;
}) {
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + spacing.md }]}>
      <View style={styles.left}>
        <IconButton
          icon="arrow-back"
          onPress={() => router.back()}
          accessibilityLabel={backLabel}
          plain
        />
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: -spacing.sm,
  },
  titles: { flex: 1 },
  title: { ...type.headlineMd, color: colors.onSurface },
  subtitle: { ...type.bodySm, color: colors.onSurfaceVariant },
}));
