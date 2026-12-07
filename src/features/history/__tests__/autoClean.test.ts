import { createTestDb } from '@/db/__fixtures__/testDb';
import { makeConfig } from '@/features/http/__fixtures__/requests';
import type { HttpResponse } from '@/features/http/types';

import { addHistory, deleteHistoryOlderThan, listHistory, retentionCutoff } from '../historyRepo';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 8); // a fixed "now", so the test never depends on the clock

const response: HttpResponse = {
  status: 200,
  statusText: 'OK',
  ok: true,
  url: 'https://a.dev',
  headers: {},
  contentType: 'application/json',
  bodyText: '{}',
  isBinary: false,
  durationMs: 10,
  sizeBytes: 2,
};

describe('retentionCutoff', () => {
  it('is "now minus N days"', () => {
    expect(retentionCutoff(30, NOW)).toBe(NOW - 30 * DAY);
  });
});

describe('deleteHistoryOlderThan (real SQLite)', () => {
  async function seed() {
    const db = await createTestDb();
    // Entries that are 1, 10, 40 and 100 days old.
    for (const age of [1, 10, 40, 100]) {
      await addHistory(
        db,
        makeConfig({ url: `https://a.dev/${age}` }),
        { response },
        NOW - age * DAY,
      );
    }
    return db;
  }
  const urls = async (db: Awaited<ReturnType<typeof seed>>) =>
    (await listHistory(db)).map((entry) => entry.request.url);

  it('keeps only entries newer than the limit', async () => {
    const db = await seed();
    expect(await deleteHistoryOlderThan(db, 30, NOW)).toBe(2); // the 40- and 100-day-old ones
    expect(await urls(db)).toEqual(['https://a.dev/1', 'https://a.dev/10']);
  });

  it('keeps everything for "Forever" (0 days)', async () => {
    const db = await seed();
    expect(await deleteHistoryOlderThan(db, 0, NOW)).toBe(0);
    expect(await urls(db)).toHaveLength(4);
  });

  it('can be run again safely (nothing more to delete)', async () => {
    const db = await seed();
    await deleteHistoryOlderThan(db, 7, NOW);
    expect(await deleteHistoryOlderThan(db, 7, NOW)).toBe(0);
    expect(await urls(db)).toEqual(['https://a.dev/1']);
  });
});
