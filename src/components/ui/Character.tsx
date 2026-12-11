import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View } from 'react-native';

import { radius, spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// The cast: the redesign's clay-style 3D characters (generated in our Google Stitch design
// project), each with a fixed JOB so the same face always means the same kind of moment.
// Square JPEGs on a cream background, so they're shown in a rounded frame (like the design).
const CAST = {
  coder: require('../../../assets/cast/coder.jpg'), // getting started, empty request
  astronaut: require('../../../assets/cast/astronaut.jpg'), // sending
  mechanic: require('../../../assets/cast/mechanic.jpg'), // network error / timeout
  hero: require('../../../assets/cast/superhero.jpg'), // all checks passed
  detective: require('../../../assets/cast/detective.jpg'), // bad request, failed checks, no results
  scientist: require('../../../assets/cast/scientist.jpg'), // speed test
  ninja: require('../../../assets/cast/ninja.jpg'), // secrets, privacy
  shrug: require('../../../assets/cast/shrug.jpg'), // nothing here yet
  tipper: require('../../../assets/cast/tipping.jpg'), // empty collections, hints
  teacher: require('../../../assets/cast/teacher.jpg'), // onboarding
} as const;

export type CharacterName = keyof typeof CAST;

type CharacterProps = {
  who: CharacterName;
  title?: string; // bold first line of the bubble ("Ready when you are")
  says?: string; // a speech bubble next to the character
  size?: number;
  layout?: 'row' | 'column'; // bubble beside (row) or below (column) the character
};

// A 3D character, optionally saying something in a speech bubble.
// It "pops" in, then bobs gently, unless the user turned on "reduce motion".
export function Character({ who, title, says, size = 64, layout = 'row' }: CharacterProps) {
  const styles = useStyles();
  // Animated values are created ONCE (useState's initializer runs only on the first render).
  // Not useRef(...).current: reading a ref during render breaks the React Compiler's rules.
  const [pop] = useState(() => new Animated.Value(0)); // 0 → 1 on mount
  const [bob] = useState(() => new Animated.Value(0)); // loops 0 → 1 → 0
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      pop.setValue(1);
      return;
    }
    // useNativeDriver: the animation runs on the UI thread, smooth even while JS is busy.
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop(); // stop when the character leaves the screen
  }, [reduceMotion, pop, bob]);

  const transform = [
    { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
    { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
  ];

  return (
    <View
      style={[styles.wrap, layout === 'column' && styles.column]}
      // Read as one sentence by screen readers: what the character SAYS matters, not the picture.
      accessible={says !== undefined}
      accessibilityLabel={title && says ? `${title}. ${says}` : says}
    >
      <Animated.View style={{ transform, opacity: pop }}>
        <Image
          source={CAST[who]}
          style={[styles.portrait, { width: size, height: size }]}
          contentFit="cover"
          accessible={false}
        />
      </Animated.View>
      {says && (
        <View style={[styles.bubble, layout === 'column' && styles.bubbleColumn]}>
          {title && <Text style={styles.title}>{title}</Text>}
          <Text style={styles.text}>{says}</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  column: { flexDirection: 'column', gap: spacing.md },
  // The character sits in a rounded square with a thin warm border (design).
  portrait: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.outlineVariant },
  // The design's bubble: a soft card, title + a short line of text.
  bubble: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  bubbleColumn: { alignSelf: 'stretch', flex: 0 },
  title: { ...type.titleMd, color: colors.onSurface },
  text: { ...type.bodySm, color: colors.onSurfaceVariant },
}));
