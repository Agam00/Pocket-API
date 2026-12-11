import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, View } from 'react-native';

import { selectIsEdited, useRequestStore } from '@/store/requestStore';
import { cardStyle } from '@/theme/styles';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// "Saved request 'Get user' in 'My API' • edited   [Update]" (design). Shows which saved request
// is open and whether it changed. When edited: Update (opens Save, which offers "Update").
// When not: ✕ detaches it (the editor becomes a new, unsaved request). Nothing for new ones.
export function RequestSourceBanner({ onUpdate }: { onUpdate: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const source = useRequestStore((state) => state.source);
  // A boolean selector: this component re-renders when "edited" flips, not on every keystroke.
  const edited = useRequestStore(selectIsEdited);
  const forgetSource = useRequestStore((state) => state.forgetSource);

  if (!source) return null;

  return (
    <View style={styles.banner}>
      <Text
        style={styles.text}
        numberOfLines={2}
        accessibilityLabel={`Saved request ${source.name} in ${source.collectionName}${edited ? ', edited' : ''}`}
      >
        Saved request &apos;{source.name}&apos; in &apos;{source.collectionName}&apos;
        {edited && <Text style={styles.edited}> • edited</Text>}
      </Text>
      {edited ? (
        <Pressable
          onPress={onUpdate}
          accessibilityRole="button"
          accessibilityLabel={`Update ${source.name}`}
          style={({ pressed }) => [styles.update, pressed && styles.pressed]}
        >
          <Text style={styles.updateText}>Update</Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={forgetSource}
          accessibilityRole="button"
          accessibilityLabel="Detach from saved request"
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <MaterialIcons name="close" size={18} color={colors.onSurfaceVariant} />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  banner: {
    ...cardStyle(colors),
    backgroundColor: colors.surfaceContainerLow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
  },
  text: { flex: 1, ...type.bodySm, color: colors.onSurface },
  edited: { color: colors.primary, fontFamily: type.labelLg.fontFamily },
  update: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  updateText: { ...type.labelLg, color: colors.primary },
  close: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
}));
