import type { SQLiteDatabase } from 'expo-sqlite';

import { likeClause, searchWords } from '@/features/search/search';
import { splitUrl } from '@/features/http/urlParams';
import { parseStoredRequest } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';

// All SQL for collections and saved requests lives here (repository pattern, like historyRepo).

export const MAX_NAME_LENGTH = 60;

export type Collection = {
  id: number;
  name: string;
  createdAt: number;
  requestCount: number;
};

export type SavedRequest = {
  id: number;
  collectionId: number;
  name: string;
  request: RequestConfig;
  createdAt: number;
};

type CollectionRow = { id: number; name: string; created_at: number; request_count: number };
type SavedRequestRow = {
  id: number;
  collection_id: number;
  name: string;
  request_json: string;
  created_at: number;
};

// ---------- Pure helpers (no database, easy to test) ----------

// Returns an error message, or null if the name is fine.
export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed === '') return 'Name is required.';
  if (trimmed.length > MAX_NAME_LENGTH) return `Keep it under ${MAX_NAME_LENGTH} characters.`;
  return null;
}

// A sensible default name for a saved request: "GET /posts/1", or "GET api.com" with no path.
export function defaultRequestName(request: RequestConfig): string {
  const withoutQuery = splitUrl(request.url.trim()).base;
  const withoutScheme = withoutQuery.replace(/^[a-z][a-z\d+.-]*:\/\//i, '');
  const slash = withoutScheme.indexOf('/');
  const path = slash === -1 ? '' : withoutScheme.slice(slash);
  const label = path !== '' && path !== '/' ? path : withoutScheme || 'New request';
  return `${request.method} ${label}`.slice(0, MAX_NAME_LENGTH);
}

export function rowToCollection(row: CollectionRow): Collection {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    requestCount: row.request_count,
  };
}

export function rowToSavedRequest(row: SavedRequestRow): SavedRequest {
  return {
    id: row.id,
    collectionId: row.collection_id,
    name: row.name,
    request: parseStoredRequest(row.request_json),
    createdAt: row.created_at,
  };
}

// ---------- Collections ----------

// LEFT JOIN + COUNT: every collection, with how many requests it holds (0 for empty ones).
const COLLECTION_SELECT = `
  SELECT c.id, c.name, c.created_at, COUNT(r.id) AS request_count
  FROM collections c
  LEFT JOIN saved_requests r ON r.collection_id = c.id`;

export async function listCollections(db: SQLiteDatabase): Promise<Collection[]> {
  const rows = await db.getAllAsync<CollectionRow>(
    `${COLLECTION_SELECT} GROUP BY c.id ORDER BY c.name COLLATE NOCASE`,
  );
  return rows.map(rowToCollection);
}

export async function getCollection(db: SQLiteDatabase, id: number): Promise<Collection | null> {
  const row = await db.getFirstAsync<CollectionRow>(
    `${COLLECTION_SELECT} WHERE c.id = ? GROUP BY c.id`,
    id,
  );
  return row ? rowToCollection(row) : null;
}

export async function createCollection(
  db: SQLiteDatabase,
  name: string,
  now = Date.now(),
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO collections (name, created_at) VALUES (?, ?)',
    name.trim(),
    now,
  );
  return result.lastInsertRowId;
}

export async function renameCollection(db: SQLiteDatabase, id: number, name: string) {
  await db.runAsync('UPDATE collections SET name = ? WHERE id = ?', name.trim(), id);
}

// Its saved requests are deleted by SQLite itself (ON DELETE CASCADE).
export async function deleteCollection(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM collections WHERE id = ?', id);
}

// ---------- Saved requests ----------

export async function listSavedRequests(
  db: SQLiteDatabase,
  collectionId: number,
): Promise<SavedRequest[]> {
  const rows = await db.getAllAsync<SavedRequestRow>(
    'SELECT * FROM saved_requests WHERE collection_id = ? ORDER BY created_at DESC',
    collectionId,
  );
  return rows.map(rowToSavedRequest);
}

export async function saveRequest(
  db: SQLiteDatabase,
  collectionId: number,
  name: string,
  request: RequestConfig,
  now = Date.now(),
): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO saved_requests (collection_id, name, request_json, created_at)
     VALUES (?, ?, ?, ?)`,
    collectionId,
    name.trim(),
    JSON.stringify(request),
    now,
  );
  return result.lastInsertRowId;
}

export async function deleteSavedRequest(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM saved_requests WHERE id = ?', id);
}

// Overwrites a saved request with a new version (same id, name and collection).
// Returns false if it no longer exists (deleted meanwhile): the caller can offer "save as new".
export async function updateSavedRequest(
  db: SQLiteDatabase,
  id: number,
  request: RequestConfig,
): Promise<boolean> {
  const result = await db.runAsync(
    'UPDATE saved_requests SET request_json = ? WHERE id = ?',
    JSON.stringify(request),
    id,
  );
  return result.changes > 0; // changes = how many rows the UPDATE touched
}

export async function renameSavedRequest(db: SQLiteDatabase, id: number, name: string) {
  await db.runAsync('UPDATE saved_requests SET name = ? WHERE id = ?', name.trim(), id);
}

// "Login" → "Login (copy)", "Login (copy)" → "Login (copy 2)" → "Login (copy 3)"...
// Always fits MAX_NAME_LENGTH (the base name is shortened, never the suffix).
export function copyName(name: string): string {
  const match = name.match(/^(.*) \(copy(?: (\d+))?\)$/);
  const base = match ? match[1] : name;
  const suffix = match ? ` (copy ${match[2] ? Number(match[2]) + 1 : 2})` : ' (copy)';
  return base.slice(0, MAX_NAME_LENGTH - suffix.length) + suffix;
}

// Copies a saved request into the SAME collection, in one SQL statement:
// INSERT ... SELECT reads the original row and writes the new one inside SQLite.
// Returns the new id, or null if the original doesn't exist (e.g. deleted meanwhile).
export async function duplicateSavedRequest(
  db: SQLiteDatabase,
  id: number,
  now = Date.now(),
): Promise<number | null> {
  const original = await db.getFirstAsync<{ name: string }>(
    'SELECT name FROM saved_requests WHERE id = ?',
    id,
  );
  if (!original) return null;
  const result = await db.runAsync(
    `INSERT INTO saved_requests (collection_id, name, request_json, created_at)
     SELECT collection_id, ?, request_json, ? FROM saved_requests WHERE id = ?`,
    copyName(original.name),
    now,
    id,
  );
  return result.lastInsertRowId;
}

// Moves a saved request to another collection. The foreign key makes SQLite refuse a
// collection id that doesn't exist, so a request can never end up "nowhere".
export async function moveSavedRequest(db: SQLiteDatabase, id: number, collectionId: number) {
  await db.runAsync('UPDATE saved_requests SET collection_id = ? WHERE id = ?', collectionId, id);
}

// ---------- Search across all collections ----------

export type SavedRequestMatch = SavedRequest & { collectionName: string };

const SEARCH_LIMIT = 50;

// Finds saved requests in ANY collection whose name, URL, method or collection name contains
// every word. json_extract reads one field out of the request_json column, inside SQLite.
export async function searchSavedRequests(
  db: SQLiteDatabase,
  query: string,
): Promise<SavedRequestMatch[]> {
  const words = searchWords(query);
  if (words.length === 0) return [];
  const where = likeClause(words, [
    'r.name',
    "json_extract(r.request_json, '$.url')",
    "json_extract(r.request_json, '$.method')",
    'c.name',
  ]);
  const rows = await db.getAllAsync<SavedRequestRow & { collection_name: string }>(
    `SELECT r.*, c.name AS collection_name
     FROM saved_requests r
     JOIN collections c ON c.id = r.collection_id
     WHERE ${where.sql}
     ORDER BY r.created_at DESC
     LIMIT ?`,
    ...where.args,
    SEARCH_LIMIT,
  );
  return rows.map((row) => ({ ...rowToSavedRequest(row), collectionName: row.collection_name }));
}
