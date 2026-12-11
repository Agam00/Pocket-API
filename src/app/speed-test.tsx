import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BarChart } from '@/components/performance/BarChart';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { StatusBadge } from '@/components/ui/Pills';
import { listTimings } from '@/features/history/historyRepo';
import { sendRequest } from '@/features/http/sendRequest';
import { statusColor } from '@/features/http/statusColor';
import { RequestError, type RequestConfig } from '@/features/http/types';
import { runRepeated } from '@/features/performance/runRepeated';
import {
  summarizeRuns,
  timeStats,
  type RunResult,
  type TimeStats,
} from '@/features/performance/stats';
import { useFocusData } from '@/hooks/useFocusData';
import { getRequestSnapshot } from '@/store/requestStore';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { Character } from '@/components/ui/Character';
import { formatDuration } from '@/utils/format';

const COUNTS = [5, 10, 25, 50];
const CONCURRENCY = [1, 3, 5];
const INPUT_ERRORS = new Set(['invalid-url', 'invalid-json', 'unknown-variable']);

// Speed test for the request on the Request screen:
//   1. Repeat it N times now (F26), and
//   2. chart how fast it was in the past, from History (F30).
export default function SpeedTestScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const db = useSQLiteContext();
  const [section, setSection] = useState<'run' | 'history'>('run');

  // A snapshot taken ONCE when the screen opens: every run sends exactly the same request,
  // even if the editor changes later. (useState's initializer runs only on the first render.)
  const [request] = useState<RequestConfig>(getRequestSnapshot);

  const [count, setCount] = useState(10);
  const [concurrency, setConcurrency] = useState(1);
  const [results, setResults] = useState<RunResult[]>([]);
  const [running, setRunning] = useState(false);
  // A problem with the request itself (bad URL, missing {{variable}}...): stops the whole run.
  const [problem, setProblem] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  // Leaving the screen stops a run in progress.
  useEffect(() => () => controllerRef.current?.abort(), []);

  async function start() {
    const controller = new AbortController();
    controllerRef.current = controller;
    setResults([]);
    setProblem(null);
    setRunning(true);

    const variables = useEnvironmentStore.getState().variables;
    const timeoutMs = useSettingsStore.getState().timeoutMs;

    await runRepeated(
      async (index, signal): Promise<RunResult | null> => {
        try {
          const response = await sendRequest(request, { signal, timeoutMs, variables });
          return {
            index,
            durationMs: response.durationMs,
            status: response.status,
            ok: response.ok,
            errorKind: null,
          };
        } catch (err) {
          const kind = err instanceof RequestError ? err.kind : 'network';
          if (kind === 'cancelled') return null; // stopped by the user: not a real result
          // Fails before anything is sent, so every run would fail the same way: stop now.
          if (INPUT_ERRORS.has(kind)) {
            if (controllerRef.current === controller) setProblem((err as Error).message);
            controller.abort();
            return null;
          }
          return { index, durationMs: null, status: null, ok: false, errorKind: kind };
        }
      },
      {
        count,
        concurrency,
        signal: controller.signal,
        // Update the screen as each result arrives, so the chart grows live.
        onResult: (result) => {
          if (result && controllerRef.current === controller) {
            setResults((current) => [...current, result].sort((a, b) => a.index - b.index));
          }
        },
      },
    );

    if (controllerRef.current === controller) {
      controllerRef.current = null;
      setRunning(false);
    }
  }

  function stop() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setRunning(false);
  }

  const summary = summarizeRuns(results);

  // ----- From History (F30) -----
  const fetchTimings = useCallback(
    () => listTimings(db, request.method, request.url),
    [db, request.method, request.url],
  );
  const { data: timings } = useFocusData(fetchTimings);
  const historyStats = timeStats(
    (timings ?? []).flatMap((t) => (t.durationMs === null ? [] : [t.durationMs])),
  );

  const statusLine =
    summary.statusCounts.map((sc) => `${sc.status}×${sc.count}`).join(', ') || 'no response';

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header (design): ← Speed Test, and a small Run now | History switcher. */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconButton
            icon="arrow-back"
            onPress={() => router.back()}
            accessibilityLabel="Back"
            plain
          />
          <Text style={styles.headerTitle} accessibilityRole="header">
            Speed Test
          </Text>
        </View>
        <View style={styles.switcher} accessibilityRole="tablist">
          {(['run', 'history'] as const).map((value) => {
            const selected = section === value;
            const label = value === 'run' ? 'Run now' : `History (${timings?.length ?? 0})`;
            return (
              <Pressable
                key={value}
                onPress={() => setSection(value)}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                style={[styles.switch, selected && styles.switchOn]}
              >
                <Text style={[styles.switchText, selected && styles.switchTextOn]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Character
          who="scientist"
          title="Let's measure how fast this API really is!"
          says={`${request.method} ${request.url || '(no URL)'}`}
        />

        {section === 'run' ? (
          <>
            {/* Controls card: Times · At once · note. */}
            <View style={styles.card}>
              <View style={styles.controlRow}>
                <Text style={styles.label}>Times</Text>
                <View style={styles.pills}>
                  {COUNTS.map((n) => (
                    <RoundPill
                      key={n}
                      label={String(n)}
                      selected={count === n}
                      onPress={() => !running && setCount(n)}
                    />
                  ))}
                </View>
              </View>
              <View style={styles.controlRow}>
                <Text style={styles.label}>At once</Text>
                <View style={styles.pills}>
                  {CONCURRENCY.map((n) => (
                    <RoundPill
                      key={n}
                      label={n === 1 ? '1 (seq)' : String(n)}
                      selected={concurrency === n}
                      tone="secondary"
                      onPress={() => !running && setConcurrency(n)}
                    />
                  ))}
                </View>
              </View>
              <Text style={styles.hint}>Runs are not saved to History.</Text>
            </View>

            {problem && <Text style={styles.error}>{problem}</Text>}

            {results.length > 0 && (
              <>
                <StatsGrid stats={summary.times} />
                <View style={styles.card}>
                  <View style={styles.countsRow}>
                    <StatusBadge
                      status={summary.errors > 0 && summary.succeeded === 0 ? null : 200}
                      label={`${summary.succeeded} OK (${statusLine})`}
                    />
                    <Text style={styles.hint}>
                      {summary.failed} other • {summary.errors} failed
                    </Text>
                  </View>
                  <BarChart
                    bars={results.map((r) => ({
                      value: r.durationMs,
                      color: r.status === null ? colors.error : statusColor(r.status),
                    }))}
                    average={summary.times?.avg}
                    accessibilityLabel={`Chart of ${results.length} runs`}
                  />
                </View>
              </>
            )}
          </>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>From History</Text>
            {timings === null ? null : timings.length === 0 ? (
              <Text style={styles.hint}>
                No past sends of this exact request yet. Send it from the Request screen and it will
                show up here.
              </Text>
            ) : (
              <>
                <Text style={styles.hint}>
                  The last {timings.length} {timings.length === 1 ? 'send' : 'sends'}, oldest on the
                  left.
                </Text>
                <StatsGrid stats={historyStats} />
                <BarChart
                  bars={timings.map((t) => ({
                    value: t.durationMs,
                    color: t.status === null ? colors.error : statusColor(t.status),
                  }))}
                  average={historyStats?.avg}
                  accessibilityLabel={`Chart of the last ${timings.length} sends from History`}
                />
              </>
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom thumb CTA (design). */}
      {section === 'run' && (
        <View style={[styles.dock, { paddingBottom: spacing.md + insets.bottom }]}>
          {running ? (
            <Button
              title={`Stop (${results.length} / ${count})`}
              icon="stop"
              variant="danger"
              onPress={stop}
              fullWidth
            />
          ) : (
            <Button
              title={`Send ${count} times`}
              icon="speed"
              onPress={start}
              disabled={request.url.trim() === ''}
              fullWidth
            />
          )}
        </View>
      )}
    </View>
  );
}

// A 48 px round pill with a mono label (design's Times / At once options).
function RoundPill({
  label,
  selected,
  onPress,
  tone = 'primary',
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  tone?: 'primary' | 'secondary';
}) {
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.round,
        selected && (tone === 'primary' ? styles.roundPrimary : styles.roundSecondary),
      ]}
    >
      <Text
        style={[
          styles.roundText,
          selected && (tone === 'primary' ? styles.onPrimary : styles.onSecondary),
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// Min · Avg · p95 · Max tiles (design): label on top, value in mono; Min green, Max orange.
function StatsGrid({ stats }: { stats: TimeStats | null }) {
  const styles = useStyles();
  const { colors } = useTheme();
  if (!stats) return null;
  const items: [string, number, string][] = [
    ['Min', stats.min, colors.statusSuccess],
    ['Avg', stats.avg, colors.onSurface],
    ['p95', stats.p95, colors.onSurface],
    ['Max', stats.max, colors.primary],
  ];
  return (
    <View style={styles.stats}>
      {items.map(([label, value, color]) => (
        <View key={label} style={styles.stat}>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={[styles.statValue, { color }]}>{formatDuration(value)}</Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginLeft: -spacing.sm,
  },
  headerTitle: { ...type.headlineMd, color: colors.onSurface },
  switcher: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainer,
  },
  switch: {
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: colors.surfaceContainerLowest },
  switchText: { ...type.labelSm, color: colors.onSurfaceVariant },
  switchTextOn: { color: colors.onSurface },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { ...cardStyle(colors), gap: 10, padding: spacing.md },
  cardTitle: { ...type.titleMd, color: colors.onSurface },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: { ...type.labelLg, color: colors.onSurface },
  pills: { flexDirection: 'row', gap: 6 },
  round: {
    minWidth: TOUCH,
    minHeight: TOUCH,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  roundPrimary: { backgroundColor: colors.primary },
  roundSecondary: { backgroundColor: colors.secondary },
  roundText: { ...type.monoSm, color: colors.onSurfaceVariant },
  onPrimary: { color: colors.onPrimary },
  onSecondary: { color: colors.onSecondary },
  hint: { ...type.bodySm, color: colors.onSurfaceVariant },
  error: { ...type.bodySm, color: colors.error },
  countsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
  },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { ...cardStyle(colors), flex: 1, alignItems: 'center', padding: 10, gap: 2 },
  statLabel: { ...type.labelSm, color: colors.onSurfaceVariant },
  statValue: { ...type.monoMd, fontSize: 15 },
  dock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
}));
