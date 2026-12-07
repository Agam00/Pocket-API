import type { SQLiteDatabase } from 'expo-sqlite';

// Each migration upgrades the database by one version. They run in order, once each.
// NEVER edit a migration that has already shipped: users' phones already ran it.
// To change the schema later, ADD a new migration at the end.
export const MIGRATIONS: readonly string[] = [
  // Version 1: request history.
  `
  CREATE TABLE history (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    method       TEXT    NOT NULL,
    url          TEXT    NOT NULL,
    request_json TEXT    NOT NULL,  -- the full request (params, headers, body) as JSON
    status       INTEGER,           -- NULL when there was no response (timeout, network error)
    error_kind   TEXT,              -- 'timeout' | 'network' when status is NULL
    duration_ms  REAL,
    size_bytes   INTEGER,
    created_at   INTEGER NOT NULL   -- Date.now() in milliseconds
  );
  CREATE INDEX idx_history_created_at ON history (created_at DESC);
  `,

  // Version 2: collections (named groups) and the requests saved inside them.
  `
  CREATE TABLE collections (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE saved_requests (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Foreign key: every saved request belongs to one collection.
    -- ON DELETE CASCADE: deleting the collection deletes its requests automatically.
    collection_id INTEGER NOT NULL REFERENCES collections (id) ON DELETE CASCADE,
    name          TEXT    NOT NULL,
    request_json  TEXT    NOT NULL,
    created_at    INTEGER NOT NULL
  );
  CREATE INDEX idx_saved_requests_collection ON saved_requests (collection_id);
  `,

  // Version 3: environments (sets of {{variables}}, e.g. "Dev" and "Production").
  // The variables are stored as one JSON list: we always load and save them together and
  // never search inside them, so a separate table would add joins for no benefit.
  `
  CREATE TABLE environments (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL,
    variables_json TEXT    NOT NULL DEFAULT '[]',
    created_at     INTEGER NOT NULL
  );
  `,
];

export const LATEST_VERSION = MIGRATIONS.length;

// Runs once when the app opens, before any screen can use the database (SQLiteProvider onInit).
export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  // Connection settings: faster writes (WAL) and enforced foreign keys. Must run outside a transaction.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  // user_version is a number SQLite stores inside the file for us: "which migrations already ran".
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion > LATEST_VERSION) {
    throw new Error('The database is newer than this version of the app.');
  }
  if (currentVersion === LATEST_VERSION) return;

  // All pending migrations + the version bump in ONE transaction: either everything applies, or nothing.
  await db.withTransactionAsync(async () => {
    for (let version = currentVersion; version < LATEST_VERSION; version++) {
      await db.execAsync(MIGRATIONS[version]);
    }
    await db.execAsync(`PRAGMA user_version = ${LATEST_VERSION}`);
  });
}
