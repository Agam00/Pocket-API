import { percentile, summarizeRuns, timeStats, type RunResult } from '../stats';

describe('percentile (nearest rank)', () => {
  const ten = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  it('p50 of 10 values is the 5th', () => {
    expect(percentile(ten, 50)).toBe(50);
  });

  it('p95 of 10 values is the slowest (rank 9.5 rounds up to 10)', () => {
    expect(percentile(ten, 95)).toBe(100);
  });

  it('p95 of 100 values is the 95th, so 5 slow ones are left out', () => {
    const hundred = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(hundred, 95)).toBe(95);
  });

  it('handles one value and no values', () => {
    expect(percentile([42], 95)).toBe(42);
    expect(percentile([], 95)).toBe(0);
  });
});

describe('timeStats', () => {
  it('sorts a copy and computes min, avg, median, p95, max', () => {
    const times = [300, 100, 200];
    expect(timeStats(times)).toEqual({
      count: 3,
      min: 100,
      avg: 200,
      p50: 200,
      p95: 300,
      max: 300,
    });
    expect(times).toEqual([300, 100, 200]); // the caller's list is untouched
  });

  it('is null when there is nothing to measure', () => {
    expect(timeStats([])).toBeNull();
  });
});

describe('summarizeRuns', () => {
  const run = (index: number, status: number | null, durationMs: number | null): RunResult => ({
    index,
    status,
    durationMs,
    ok: status !== null && status >= 200 && status < 300,
    errorKind: status === null ? 'timeout' : null,
  });

  it('counts successes, failed statuses and errors separately', () => {
    const summary = summarizeRuns([
      run(0, 200, 100),
      run(1, 200, 300),
      run(2, 500, 200),
      run(3, null, null),
    ]);
    expect(summary.succeeded).toBe(2);
    expect(summary.failed).toBe(1);
    expect(summary.errors).toBe(1);
    expect(summary.statusCounts).toEqual([
      { status: 200, count: 2 },
      { status: 500, count: 1 },
    ]);
  });

  it('times only include runs that got a response', () => {
    const summary = summarizeRuns([run(0, 200, 100), run(1, null, null), run(2, 404, 300)]);
    expect(summary.times).toMatchObject({ count: 2, min: 100, max: 300, avg: 200 });
  });

  it('no runs → no times', () => {
    expect(summarizeRuns([]).times).toBeNull();
  });
});
