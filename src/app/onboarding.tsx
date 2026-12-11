import MaterialIcons from '@expo/vector-icons/MaterialIcons';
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
import { cardStyle } from '@/theme/styles';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

type Slide = { character: CharacterName; title: string; short: string; text: string };

// Exported so a test can check the content without rendering a pager.
export const SLIDES: Slide[] = [
  {
    character: 'teacher',
    title: 'Send any API request from your phone',
    short: 'Send requests from your phone',
    text: 'GET, POST, headers, JSON, auth. Test endpoints, check status codes and timing anywhere.',
  },
  {
    character: 'hero',
    title: 'Save, organise and test your requests',
    short: 'Save, organise & test requests',
    text: 'Collections, history, environments like {{baseUrl}}, and checks that pass or fail.',
  },
  {
    character: 'ninja',
    title: 'Private by design',
    short: 'Private: no cloud, encrypted',
    text: 'No account, no cloud. Everything stays on this phone, and secrets are encrypted.',
  },
];

// Shown once, on the very first launch (the tabs layout sends new users here).
export default function OnboardingScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const isLast = page === SLIDES.length - 1;

  function finish() {
    useSettingsStore.getState().setHasOnboarded(true);
    router.replace('/'); // replace: Back must not bring the welcome cards back
  }

  function goTo(index: number) {
    scrollRef.current?.scrollTo({ x: width * index, animated: true });
    setPage(index);
  }

  function next() {
    if (isLast) return finish();
    goTo(page + 1);
  }

  // A swipe ends on a page boundary (pagingEnabled): which page is it?
  function onSwipeEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Top bar (design 1): rocket tile + name, and Skip. */}
      <View style={styles.top}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <MaterialIcons name="rocket-launch" size={20} color={colors.onPrimary} />
          </View>
          <Text style={styles.brand}>Pocket API</Text>
        </View>
        {!isLast && (
          <Pressable onPress={finish} accessibilityRole="button" style={styles.skip}>
            <Text style={styles.skipText}>Skip</Text>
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
        style={styles.pager}
      >
        {SLIDES.map((slide, i) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={styles.card}>
              <Character who={slide.character} size={150} />
              <View style={styles.step}>
                <Text style={styles.stepText}>
                  Step {i + 1} of {SLIDES.length}
                </Text>
              </View>
              <Text style={styles.title} accessibilityRole="header">
                {slide.title}
              </Text>
              <Text style={styles.text}>{slide.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Small previews of the OTHER steps; tap one to jump there. */}
      <View style={styles.previews}>
        {SLIDES.map((slide, i) =>
          i === page ? null : (
            <Pressable
              key={slide.title}
              onPress={() => goTo(i)}
              accessibilityRole="button"
              accessibilityLabel={`Go to step ${i + 1}: ${slide.short}`}
              style={styles.preview}
            >
              <Character who={slide.character} size={40} />
              <Text style={styles.previewText} numberOfLines={2}>
                {i + 1}. {slide.short}
              </Text>
            </Pressable>
          ),
        )}
      </View>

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
        <View style={styles.buttons}>
          {!isLast && (
            <View style={styles.flex}>
              <Button title="Next" variant="secondary" onPress={next} fullWidth />
            </View>
          )}
          <View style={styles.flex}>
            <Button title="Get started" icon="arrow-forward" onPress={finish} fullWidth />
          </View>
        </View>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  logo: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  brand: { ...type.titleMd, color: colors.onSurface },
  skip: { minHeight: TOUCH, paddingHorizontal: spacing.lg, justifyContent: 'center' },
  skipText: { ...type.labelLg, color: colors.onSurfaceVariant },
  pager: { flexGrow: 1 },
  slide: { justifyContent: 'center', paddingHorizontal: spacing.lg },
  card: {
    ...cardStyle(colors),
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.lg,
  },
  step: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLow,
  },
  stepText: { ...type.labelLg, color: colors.primary },
  title: { ...type.displayLg, color: colors.onSurface, textAlign: 'center' },
  text: { ...type.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' },
  previews: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  preview: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLow,
  },
  previewText: { flex: 1, ...type.bodySm, color: colors.onSurface },
  bottom: { padding: spacing.lg, gap: spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.outlineVariant },
  dotActive: { width: 28, backgroundColor: colors.primary },
  buttons: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
}));
