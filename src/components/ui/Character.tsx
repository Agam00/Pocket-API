import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View } from 'react-native';

import { fontSize, fonts, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// The cast (like Duolingo's characters): Microsoft Fluent 3D people (MIT license, see
// assets/characters/LICENSE-fluentui-emoji.txt). Each one has a JOB, so the same character
// always means the same kind of moment, and users learn to read them at a glance.
const CAST = {
  coder: require('../../../assets/characters/coder.png'), // getting started, tips
  astronaut: require('../../../assets/characters/astronaut.png'), // sending
  mechanic: require('../../../assets/characters/mechanic.png'), // errors
  hero: require('../../../assets/characters/hero.png'), // all checks passed
  detective: require('../../../assets/characters/detective.png'), // failed checks, no results
  scientist: require('../../../assets/characters/scientist.png'), // speed test
  ninja: require('../../../assets/characters/ninja.png'), // secrets, privacy
  shrug: require('../../../assets/characters/shrug.png'), // nothing here yet
  tipper: require('../../../assets/characters/tipper.png'), // empty collections, hints
  teacher: require('../../../assets/characters/teacher.png'), // onboarding
  ok: require('../../../assets/characters/ok.png'), // done, saved
} as const;

export type CharacterName = keyof typeof CAST;

type CharacterProps = {
  who: CharacterName;
  says?: string; // a speech bubble next to the character
  size?: number;
  layout?: 'row' | 'column'; // bubble beside (row) or below (column) the character
};

// A 3D character, optionally saying something in a speech bubble.
// It "pops" in, then bobs gently, unless the user turned on "reduce motion".
export function Character({ who, says, size = 88, layout = 'row' }: CharacterProps) {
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
      accessibilityLabel={says}
    >
      <Animated.View style={{ transform, opacity: pop }}>
        <Image
          source={CAST[who]}
          style={{ width: size, height: size }}
          contentFit="contain"
          accessible={false}
        />
      </Animated.View>
      {says && (
        <View style={[styles.bubble, layout === 'column' && styles.bubbleColumn]}>
          {/* The little triangle "tail" pointing at the character. */}
          <View style={layout === 'row' ? styles.tailLeft : styles.tailUp} />
          <Text style={styles.text}>{says}</Text>
        </View>
      )}
    </View>
  );
}

const TAIL = 8;

const useStyles = makeStyles((colors) => ({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  column: { flexDirection: 'column', gap: spacing.md },
  bubble: {
    flexShrink: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.border,
    borderBottomColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  bubbleColumn: { alignSelf: 'stretch' },
  // CSS-style triangle: a zero-size box with thick borders, only one of them colored.
  tailLeft: {
    position: 'absolute',
    left: -TAIL - 2,
    top: '50%',
    marginTop: -TAIL,
    borderTopWidth: TAIL,
    borderBottomWidth: TAIL,
    borderRightWidth: TAIL,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: colors.border,
  },
  tailUp: {
    position: 'absolute',
    top: -TAIL - 2,
    alignSelf: 'center',
    borderLeftWidth: TAIL,
    borderRightWidth: TAIL,
    borderBottomWidth: TAIL,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.border,
  },
  text: { color: colors.text, fontFamily: fonts.semibold, fontSize: fontSize.md, lineHeight: 21 },
}));
