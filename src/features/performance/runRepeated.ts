// Runs one async job `count` times, with at most `concurrency` running at the same time.
//
// The "worker pool" pattern: start `concurrency` workers; each one takes the next job
// number, runs it, then takes another, until none are left. So:
//   concurrency 1 → strictly one after another (the most honest timings)
//   concurrency 3 → like 3 users at once (more realistic load, timings get noisier)
//
// Stopping: when `signal` is aborted, no NEW jobs start. Jobs already running get the same
// signal, so they can cancel themselves too.

export const MAX_REPEAT = 100; // a phone app is not a load-testing tool: be kind to servers
export const MAX_CONCURRENCY = 5;

export async function runRepeated<T>(
  job: (index: number, signal: AbortSignal) => Promise<T>,
  {
    count,
    concurrency = 1,
    signal,
    onResult,
  }: {
    count: number;
    concurrency?: number;
    signal: AbortSignal;
    onResult?: (result: T, index: number) => void;
  },
): Promise<T[]> {
  const total = clamp(count, 0, MAX_REPEAT);
  const workers = clamp(concurrency, 1, MAX_CONCURRENCY);
  const results: T[] = [];
  let next = 0; // the next job number to hand out (shared by all workers)

  async function worker() {
    while (next < total && !signal.aborted) {
      const index = next;
      next += 1; // safe: JavaScript runs one piece of code at a time, nothing runs between these lines
      const result = await job(index, signal);
      results[index] = result; // by index, so results stay in start order even if they finish out of order
      onResult?.(result, index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(workers, total) }, worker));
  // After a stop, some slots were never filled: drop the holes.
  return results.filter((r) => r !== undefined);
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(Math.floor(value), min), max);
}
