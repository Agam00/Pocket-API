import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Character, type CharacterName } from '@/components/ui/Character';
import { useSettingsStore } from '@/store/settingsStore';
import { fontSize, fonts, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type Slide = { character: CharacterName; title: string; text: string };

// Exported so a test can check the content without rendering a pager.
export const SLIDES: Slide[] = [
  {
    character: 'astronaut',
    title: 'Send any API request from your phone',
    text: 'GET, POST, headers, JSON, auth. Test endpoints, check status codes and timing anywhere.',
  },
  {
    character: 'teacher',
    title: 'Save, organise and test your requests',
    text: 'Collections, history, environments like {{baseUrl}}, and checks that pass or fail.',
  },
  {
    character: 'ninja',
    title: 'Private by design',
    text: 'No account, no cloud. Everything stays on this phone, and secrets are encrypted.',
  },
];

// Shown once, on the very first launch (the tabs layout sends new users here).
export default function OnboardingScreen() {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const isLast = page === SLIDES.length - 1;

  function finish() {
    useSettingsStore.getState().setHasOnboarded(true);
    router.replace('/'); // replace: Back must not bring the welcome cards back
  }

  function next() {
    if (isLast) return finish();
    scrollRef.current?.scrollTo({ x: width * (page + 1), animated: true });
    setPage(page + 1);
  }

  // A swipe ends on a page boundary (pagingEnabled): which page is it?
  function onSwipeEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.top}>
        <Text style={styles.brand}>Pocket API</Text>
        {!isLast && (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        )}
      </View>

      {/* pagingEnabled: each swipe snaps to exactly one full-width page. */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onSwipeEnd}
      >
        {SLIDES.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={styles.bubble}>
              <Character who={slide.character} size={170} />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {slide.title}
            </Text>
            <Text style={styles.text}>{slide.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottom}>
        <View
          style={styles.dots}
          accessible
          accessibilityLabel={`Page ${page + 1} of ${SLIDES.length}`}
        >
          {SLIDES.map((slide, i) => (
            <View key={slide.title} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>
        <Button title={isLast ? 'Get started' : 'Next'} onPress={next} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  brand: { color: colors.primary, fontFamily: fonts.black, fontSize: fontSize.lg },
  skip: { color: colors.textMuted, fontFamily: fonts.bold, fontSize: fontSize.md },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  // A soft round "stage" behind the big emoji.
  bubble: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.black,
    fontSize: 26,
    textAlign: 'center',
    lineHeight: 32,
  },
  text: { color: colors.textMuted, fontSize: fontSize.md, textAlign: 'center', lineHeight: 22 },
  bottom: { padding: spacing.xl, gap: spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: colors.borderStrong },
  dotActive: { width: 28, backgroundColor: colors.primary },
}));
