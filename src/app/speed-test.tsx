import { Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { BarChart } from '@/components/performance/BarChart';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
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
import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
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
  const db = useSQLiteContext();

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

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Speed test' }} />

      <Character who="scientist" says="Let's measure how fast this API really is!" />

      <Text style={styles.request} numberOfLines={2}>
        <Text style={styles.method}>{request.method} </Text>
        {request.url || '(no URL)'}
      </Text>

      {/* ----- Repeat ----- */}
      <View style={styles.card}>
        <Text style={styles.title}>Repeat</Text>
        <Text style={styles.label}>Times</Text>
        <View style={styles.row}>
          {COUNTS.map((n) => (
            <Chip
              key={n}
              label={String(n)}
              selected={count === n}
              onPress={() => !running && setCount(n)}
            />
          ))}
        </View>
        <Text style={styles.label}>At once</Text>
        <View style={styles.row}>
          {CONCURRENCY.map((n) => (
            <Chip
              key={n}
              label={n === 1 ? '1 (one by one)' : String(n)}
              selected={concurrency === n}
              onPress={() => !running && setConcurrency(n)}
            />
          ))}
        </View>
        <Text style={styles.hint}>
          Runs are not saved to History. One by one gives the most accurate times.
        </Text>

        {running ? (
          <Button
            title={`Stop (${results.length} / ${count})`}
            onPress={stop}
            variant="secondary"
          />
        ) : (
          <Button
            title={`Send ${count} times`}
            emoji="bolt"
            onPress={start}
            disabled={request.url.trim() === ''}
          />
        )}

        {problem && <Text style={styles.error}>{problem}</Text>}

        {results.length > 0 && (
          <>
            <StatsGrid stats={summary.times} />
            <Text style={styles.counts}>
              <Text style={{ color: colors.success }}>{summary.succeeded} OK</Text>
              {summary.failed > 0 && (
                <Text style={{ color: colors.warning }}> · {summary.failed} other status</Text>
              )}
              {summary.errors > 0 && (
                <Text style={{ color: colors.danger }}> · {summary.errors} no response</Text>
              )}
              {summary.statusCounts.length > 0 &&
                `   (${summary.statusCounts.map((s) => `${s.status}×${s.count}`).join(', ')})`}
            </Text>
            <BarChart
              bars={results.map((r) => ({
                value: r.durationMs,
                color: r.status === null ? colors.danger : statusColor(r.status),
              }))}
              average={summary.times?.avg}
              accessibilityLabel={`Chart of ${results.length} runs`}
            />
          </>
        )}
      </View>

      {/* ----- History ----- */}
      <View style={styles.card}>
        <Text style={styles.title}>From History</Text>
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
                color: t.status === null ? colors.danger : statusColor(t.status),
              }))}
              average={historyStats?.avg}
              accessibilityLabel={`Chart of the last ${timings.length} sends from History`}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

function StatsGrid({ stats }: { stats: TimeStats | null }) {
  const styles = useStyles();
  if (!stats) return null;
  const items: [string, number][] = [
    ['Min', stats.min],
    ['Avg', stats.avg],
    ['p95', stats.p95],
    ['Max', stats.max],
  ];
  return (
    <View style={styles.stats}>
      {items.map(([label, value]) => (
        <View key={label} style={styles.stat}>
          <Text style={styles.statValue}>{formatDuration(value)}</Text>
          <Text style={styles.statLabel}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  content: { padding: spacing.lg, gap: spacing.lg, backgroundColor: colors.background },
  request: { color: colors.text, fontSize: fontSize.md },
  method: { fontFamily: fonts.bold },
  card: { ...cardStyle(colors), gap: spacing.sm, padding: spacing.lg },
  title: { color: colors.text, fontSize: fontSize.lg, fontFamily: fonts.bold },
  label: { color: colors.textMuted, fontSize: fontSize.sm, marginTop: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textMuted, fontSize: fontSize.sm },
  error: { color: colors.danger, fontSize: fontSize.sm },
  counts: { color: colors.textMuted, fontSize: fontSize.sm },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  // Small stat tiles (Min · Avg · p95 · Max), like the Stitch design.
  stat: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm + 4,
    backgroundColor: colors.surface,
  },
  statValue: { color: colors.text, fontSize: fontSize.md, fontFamily: fonts.bold },
  statLabel: { color: colors.textMuted, fontSize: fontSize.sm },
}));
