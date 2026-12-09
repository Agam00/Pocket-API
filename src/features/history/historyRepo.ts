import type { SQLiteDatabase } from 'expo-sqlite';

import { parseStoredRequest } from '@/features/http/defaults';
import type { RequestConfig, SendOutcome } from '@/features/http/types';

// The "repository": the ONLY place that writes SQL for history.
// Screens call these functions and never see SQL.

export const HISTORY_LIMIT = 500; // keep the newest 500, so the database can't grow forever

export type HistoryEntry = {
  id: number;
  request: RequestConfig;
  status: number | null;
  errorKind: string | null;
  durationMs: number | null;
  sizeBytes: number | null;
  createdAt: number;
};

// One row exactly as SQLite returns it (snake_case columns).
export type HistoryRow = {
  id: number;
  method: string;
  url: string;
  request_json: string;
  status: number | null;
  error_kind: string | null;
  duration_ms: number | null;
  size_bytes: number | null;
  created_at: number;
};

// Only requests that actually went out belong in history.
// Bad URL / bad JSON never left the phone, and a cancel is the user's own choice.
export function shouldSaveToHistory(outcome: SendOutcome): boolean {
  if ('response' in outcome) return true;
  return outcome.error.kind === 'timeout' || outcome.error.kind === 'network';
}

export function rowToEntry(row: HistoryRow): HistoryEntry {
  return {
    id: row.id,
    request: parseStoredRequest(row.request_json),
    status: row.status,
    errorKind: row.error_kind,
    durationMs: row.duration_ms,
    sizeBytes: row.size_bytes,
    createdAt: row.created_at,
  };
}

export async function addHistory(
  db: SQLiteDatabase,
  request: RequestConfig,
  outcome: SendOutcome,
  now = Date.now(),
): Promise<void> {
  const response = 'response' in outcome ? outcome.response : null;

  await db.withTransactionAsync(async () => {
    // "?" placeholders: SQLite inserts the values safely. Never glue values into SQL strings.
    await db.runAsync(
      `INSERT INTO history
         (method, url, request_json, status, error_kind, duration_ms, size_bytes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      request.method,
      request.url,
      JSON.stringify(request),
      response?.status ?? null,
      'error' in outcome ? outcome.error.kind : null,
      response?.durationMs ?? null,
      response?.sizeBytes ?? null,
      now,
    );

    // Trim: delete everything older than the newest HISTORY_LIMIT rows.
    await db.runAsync(
      `DELETE FROM history
       WHERE id NOT IN (SELECT id FROM history ORDER BY created_at DESC LIMIT ?)`,
      HISTORY_LIMIT,
    );
  });
}

export async function listHistory(db: SQLiteDatabase): Promise<HistoryEntry[]> {
  const rows = await db.getAllAsync<HistoryRow>(
    'SELECT * FROM history ORDER BY created_at DESC LIMIT ?',
    HISTORY_LIMIT,
  );
  return rows.map(rowToEntry);
}

export async function deleteHistory(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM history WHERE id = ?', id);
}

// ---------- Auto-clean (F33) ----------

const DAY_MS = 24 * 60 * 60 * 1000;

// "Keep 30 days" → the oldest timestamp to keep. Pure, so it's easy to test.
export function retentionCutoff(days: number, now = Date.now()): number {
  return now - days * DAY_MS;
}

// Deletes history older than `days` days. Returns how many entries were removed.
// days = 0 means "keep forever" (only the 500-entry limit applies).
export async function deleteHistoryOlderThan(
  db: SQLiteDatabase,
  days: number,
  now = Date.now(),
): Promise<number> {
  if (days <= 0) return 0;
  const result = await db.runAsync(
    'DELETE FROM history WHERE created_at < ?', // uses idx_history_created_at
    retentionCutoff(days, now),
  );
  return result.changes;
}

export async function clearHistory(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM history');
}

// ---------- Response time chart (F30) ----------

export type TimingPoint = {
  durationMs: number | null; // null: no response (timeout, network error)
  status: number | null;
  createdAt: number;
};

// The last `limit` sends of the same method + URL, OLDEST first (a chart reads left → right).
// The URL is the one typed ({{baseUrl}}/users), so it matches across environments too.
export async function listTimings(
  db: SQLiteDatabase,
  method: string,
  url: string,
  limit = 30,
): Promise<TimingPoint[]> {
  const rows = await db.getAllAsync<{
    duration_ms: number | null;
    status: number | null;
    created_at: number;
  }>(
    // Inner query: the NEWEST `limit` rows. Outer query: put them back in time order.
    `SELECT duration_ms, status, created_at FROM (
       SELECT duration_ms, status, created_at FROM history
       WHERE method = ? AND url = ?
       ORDER BY created_at DESC
       LIMIT ?
     ) ORDER BY created_at ASC`,
    method,
    url,
    limit,
  );
  return rows.map((row) => ({
    durationMs: row.duration_ms,
    status: row.status,
    createdAt: row.created_at,
  }));
}

// Distinct URLs, most recently used first. Feeds the URL suggestions.
export async function listRecentUrls(db: SQLiteDatabase, limit = 100): Promise<string[]> {
  const rows = await db.getAllAsync<{ url: string }>(
    `SELECT url, MAX(created_at) AS last_used
     FROM history
     GROUP BY url
     ORDER BY last_used DESC
     LIMIT ?`,
    limit,
  );
  return rows.map((row) => row.url);
}
