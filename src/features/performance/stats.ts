// Numbers that describe a list of response times. Pure functions: easy to test.

// The value that `p` percent of the times are at or below (nearest-rank method).
// p95 = "95% of requests were this fast or faster". Unlike the average, one very slow
// request can't hide in it, and unlike max, one fluke doesn't decide it.
export function percentile(sortedTimes: readonly number[], p: number): number {
  if (sortedTimes.length === 0) return 0;
  const rank = Math.ceil((p / 100) * sortedTimes.length); // 1-based
  const index = Math.min(Math.max(rank, 1), sortedTimes.length) - 1;
  return sortedTimes[index];
}

export type TimeStats = {
  count: number;
  min: number;
  avg: number;
  p50: number; // the median: half were faster, half slower
  p95: number;
  max: number;
};

export function timeStats(times: readonly number[]): TimeStats | null {
  if (times.length === 0) return null;
  const sorted = [...times].sort((a, b) => a - b); // copy: never reorder the caller's list
  const total = sorted.reduce((sum, t) => sum + t, 0);
  return {
    count: sorted.length,
    min: sorted[0],
    avg: total / sorted.length,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    max: sorted[sorted.length - 1],
  };
}

// One run of the request: a response (any status) or an error with no response.
export type RunResult = {
  index: number; // 0-based position in the series (the order they were STARTED)
  durationMs: number | null; // null: no response (timeout, network error)
  status: number | null;
  ok: boolean;
  errorKind: string | null;
};

export type RunSummary = {
  times: TimeStats | null; // only runs that got a response
  succeeded: number; // 2xx
  failed: number; // other status codes
  errors: number; // no response at all
  statusCounts: { status: number; count: number }[]; // sorted by status code
};

export function summarizeRuns(results: readonly RunResult[]): RunSummary {
  const counts = new Map<number, number>();
  let succeeded = 0;
  let failed = 0;
  let errors = 0;
  const times: number[] = [];
  for (const result of results) {
    if (result.status === null) {
      errors += 1;
      continue;
    }
    if (result.durationMs !== null) times.push(result.durationMs);
    if (result.ok) succeeded += 1;
    else failed += 1;
    counts.set(result.status, (counts.get(result.status) ?? 0) + 1);
  }
  return {
    times: timeStats(times),
    succeeded,
    failed,
    errors,
    statusCounts: [...counts]
      .sort(([a], [b]) => a - b)
      .map(([status, count]) => ({ status, count })),
  };
}
