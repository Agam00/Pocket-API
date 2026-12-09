import { MAX_CONCURRENCY, MAX_REPEAT, runRepeated } from '../runRepeated';

// A job we control: records how many run at the same time, finishes when told to.
function makeJobs() {
  let running = 0;
  let maxRunning = 0;
  const started: number[] = [];
  const job = async (index: number) => {
    started.push(index);
    running += 1;
    maxRunning = Math.max(maxRunning, running);
    // Later jobs finish FIRST, to prove results keep their start order anyway.
    await new Promise((resolve) => setTimeout(resolve, 10 - (index % 3) * 3));
    running -= 1;
    return `result ${index}`;
  };
  return { job, started, maxRunning: () => maxRunning };
}

describe('runRepeated', () => {
  it('runs the job N times and keeps results in start order', async () => {
    const { job } = makeJobs();
    const results = await runRepeated(job, {
      count: 5,
      concurrency: 3,
      signal: new AbortController().signal,
    });
    expect(results).toEqual(['result 0', 'result 1', 'result 2', 'result 3', 'result 4']);
  });

  it('one at a time by default', async () => {
    const jobs = makeJobs();
    await runRepeated(jobs.job, { count: 4, signal: new AbortController().signal });
    expect(jobs.maxRunning()).toBe(1);
  });

  it('never runs more than `concurrency` at once', async () => {
    const jobs = makeJobs();
    await runRepeated(jobs.job, {
      count: 10,
      concurrency: 3,
      signal: new AbortController().signal,
    });
    expect(jobs.maxRunning()).toBe(3);
  });

  it('reports each result as it arrives', async () => {
    const seen: number[] = [];
    await runRepeated(async (i) => i, {
      count: 3,
      signal: new AbortController().signal,
      onResult: (_, index) => seen.push(index),
    });
    expect(seen).toEqual([0, 1, 2]);
  });

  it('stop: no new jobs start after the signal is aborted', async () => {
    const controller = new AbortController();
    const results = await runRepeated(
      async (index) => {
        if (index === 1) controller.abort(); // user taps Stop during the 2nd run
        return index;
      },
      { count: 10, signal: controller.signal },
    );
    expect(results).toEqual([0, 1]);
  });

  it('limits count and concurrency to safe values', async () => {
    const jobs = makeJobs();
    const results = await runRepeated(async (i) => i, {
      count: 1000,
      signal: new AbortController().signal,
    });
    expect(results).toHaveLength(MAX_REPEAT);

    await runRepeated(jobs.job, {
      count: 20,
      concurrency: 50,
      signal: new AbortController().signal,
    });
    expect(jobs.maxRunning()).toBe(MAX_CONCURRENCY);
  });

  it('count 0 or nonsense runs nothing', async () => {
    const job = jest.fn(async () => 1);
    const signal = new AbortController().signal;
    expect(await runRepeated(job, { count: 0, signal })).toEqual([]);
    expect(await runRepeated(job, { count: Number.NaN, signal })).toEqual([]);
    expect(job).not.toHaveBeenCalled();
  });
});
