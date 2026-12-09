import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { selectIsEdited, useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// "📁 Work › Login • edited  ✕": shows which saved request is open, and if it was changed.
// Renders nothing for a new (unsaved) request.
export function RequestSourceBanner() {
  const styles = useStyles();
  const { colors } = useTheme();
  const source = useRequestStore((state) => state.source);
  // A boolean selector: this component re-renders when "edited" flips, not on every keystroke.
  const edited = useRequestStore(selectIsEdited);
  const forgetSource = useRequestStore((state) => state.forgetSource);

  if (!source) return null;

  return (
    <View
      style={styles.banner}
      accessible
      accessibilityLabel={`Saved request ${source.name} in ${source.collectionName}${edited ? ', edited' : ''}`}
    >
      <Ionicons name="folder-outline" size={16} color={colors.primary} />
      <Text style={styles.text} numberOfLines={1}>
        <Text style={styles.muted}>{source.collectionName} › </Text>
        {source.name}
        {edited && <Text style={styles.edited}> • edited</Text>}
      </Text>
      <Pressable
        onPress={forgetSource}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Detach from saved request"
      >
        <Ionicons name="close" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.semibold },
  muted: { color: colors.textMuted, fontWeight: '400' },
  edited: { color: colors.warning, fontFamily: fonts.semibold },
}));
