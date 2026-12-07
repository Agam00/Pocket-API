import type { SQLiteDatabase } from 'expo-sqlite';

import { makeConfig } from '@/features/http/__fixtures__/requests';
import { RequestError, type HttpResponse } from '@/features/http/types';

import {
  HISTORY_LIMIT,
  addHistory,
  rowToEntry,
  shouldSaveToHistory,
  type HistoryRow,
} from '../historyRepo';

const response: HttpResponse = {
  status: 200,
  statusText: 'OK',
  ok: true,
  url: 'https://api.example.com/items',
  headers: {},
  contentType: 'application/json',
  bodyText: '[]',
  isBinary: false,
  durationMs: 120,
  sizeBytes: 2,
};

describe('shouldSaveToHistory', () => {
  it('saves every response, even 404 or 500', () => {
    expect(shouldSaveToHistory({ response: { ...response, status: 500, ok: false } })).toBe(true);
  });

  it.each([
    ['timeout', true],
    ['network', true],
    ['cancelled', false],
    ['invalid-url', false],
    ['invalid-json', false],
  ] as const)('error %s → %s', (kind, expected) => {
    expect(shouldSaveToHistory({ error: new RequestError(kind, 'x') })).toBe(expected);
  });
});

describe('rowToEntry', () => {
  it('turns a database row into an app object and parses the saved request', () => {
    const request = makeConfig({ method: 'POST', bodyType: 'json', body: '{"a":1}' });
    const row: HistoryRow = {
      id: 7,
      method: 'POST',
      url: request.url,
      request_json: JSON.stringify(request),
      status: null,
      error_kind: 'timeout',
      duration_ms: null,
      size_bytes: null,
      created_at: 1_700_000_000_000,
    };

    expect(rowToEntry(row)).toEqual({
      id: 7,
      request,
      status: null,
      errorKind: 'timeout',
      durationMs: null,
      sizeBytes: null,
      createdAt: 1_700_000_000_000,
    });
  });
});

describe('addHistory', () => {
  // A fake database that records the SQL it receives, so we can check our queries
  // without a real SQLite file (that only exists on a phone).
  function fakeDb() {
    const calls: { sql: string; params: unknown[] }[] = [];
    const db = {
      runAsync: jest.fn(async (sql: string, ...params: unknown[]) => {
        calls.push({ sql, params });
        return { lastInsertRowId: 1, changes: 1 };
      }),
      withTransactionAsync: jest.fn(async (task: () => Promise<void>) => task()),
    };
    return { db: db as unknown as SQLiteDatabase, calls };
  }

  it('inserts the request with bound values, inside a transaction', async () => {
    const { db, calls } = fakeDb();
    const request = makeConfig();

    await addHistory(db, request, { response }, 123);

    expect(db.withTransactionAsync).toHaveBeenCalledTimes(1);
    expect(calls[0].sql).toContain('INSERT INTO history');
    expect(calls[0].params).toEqual([
      'GET',
      request.url,
      JSON.stringify(request),
      200,
      null,
      120,
      2,
      123,
    ]);
  });

  it('stores the error kind and no status when there was no response', async () => {
    const { db, calls } = fakeDb();

    await addHistory(db, makeConfig(), { error: new RequestError('timeout', 'x') }, 1);

    expect(calls[0].params.slice(3, 7)).toEqual([null, 'timeout', null, null]);
  });

  it('trims old rows to the newest HISTORY_LIMIT', async () => {
    const { db, calls } = fakeDb();

    await addHistory(db, makeConfig(), { response }, 1);

    expect(calls[1].sql).toContain('DELETE FROM history');
    expect(calls[1].params).toEqual([HISTORY_LIMIT]);
  });
});
