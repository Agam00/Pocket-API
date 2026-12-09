import { createTestDb } from '@/db/__fixtures__/testDb';
import { makeConfig } from '@/features/http/__fixtures__/requests';
import { RequestError, type HttpResponse } from '@/features/http/types';

import { addHistory, listTimings } from '../historyRepo';

const response = (durationMs: number, status = 200): HttpResponse => ({
  status,
  statusText: '',
  ok: status < 300,
  url: 'https://a.dev/users',
  headers: {},
  contentType: 'application/json',
  bodyText: '{}',
  isBinary: false,
  durationMs,
  sizeBytes: 2,
});

describe('listTimings (real SQLite)', () => {
  it('returns only the same method + URL, oldest first', async () => {
    const db = await createTestDb();
    const users = makeConfig({ method: 'GET', url: 'https://a.dev/users' });
    await addHistory(db, users, { response: response(300) }, 3000);
    await addHistory(db, users, { response: response(100) }, 1000);
    await addHistory(db, { ...users, method: 'POST' }, { response: response(999) }, 2000);
    await addHistory(
      db,
      makeConfig({ url: 'https://a.dev/other' }),
      { response: response(9) },
      2500,
    );

    const points = await listTimings(db, 'GET', 'https://a.dev/users');
    expect(points).toEqual([
      { durationMs: 100, status: 200, createdAt: 1000 },
      { durationMs: 300, status: 200, createdAt: 3000 },
    ]);
  });

  it('keeps the NEWEST `limit` entries (still oldest first)', async () => {
    const db = await createTestDb();
    const users = makeConfig({ url: 'https://a.dev/users' });
    for (let i = 1; i <= 5; i++) await addHistory(db, users, { response: response(i * 10) }, i);

    const points = await listTimings(db, 'GET', 'https://a.dev/users', 3);
    expect(points.map((p) => p.createdAt)).toEqual([3, 4, 5]);
  });

  it('includes sends with no response (null time and status)', async () => {
    const db = await createTestDb();
    const users = makeConfig({ url: 'https://a.dev/users' });
    await addHistory(db, users, { error: new RequestError('timeout', 'slow') }, 1);

    expect(await listTimings(db, 'GET', 'https://a.dev/users')).toEqual([
      { durationMs: null, status: null, createdAt: 1 },
    ]);
  });
});
