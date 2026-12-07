import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync } from 'node:sqlite';

import { migrateDb } from '../migrations';

// A REAL SQLite database for Jest tests, in memory.
//
// expo-sqlite only exists on a phone, but Node has SQLite built in (node:sqlite). This adapter
// gives it the few expo-sqlite methods our repos use, so repo functions run unchanged against a
// real database: real SQL, real foreign keys, real errors. Better than a fake that only records
// SQL text, which can't tell you if the SQL actually works.
export async function createTestDb(): Promise<SQLiteDatabase> {
  const sqlite = new DatabaseSync(':memory:');

  // Node returns rows with a null prototype; copy them into plain objects for toEqual.
  const plain = <T>(row: unknown) => ({ ...(row as object) }) as T;

  const db = {
    execAsync: async (sql: string) => {
      sqlite.exec(sql);
    },
    runAsync: async (sql: string, ...params: unknown[]) => {
      const result = sqlite.prepare(sql).run(...(params as never[]));
      return { lastInsertRowId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    getFirstAsync: async <T>(sql: string, ...params: unknown[]) => {
      const row = sqlite.prepare(sql).get(...(params as never[]));
      return row === undefined ? null : plain<T>(row);
    },
    getAllAsync: async <T>(sql: string, ...params: unknown[]) =>
      sqlite
        .prepare(sql)
        .all(...(params as never[]))
        .map((row) => plain<T>(row)),
    withTransactionAsync: async (task: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as SQLiteDatabase;

  // Same setup as the app: all migrations, foreign keys ON. (WAL is ignored for :memory:.)
  await migrateDb(db);
  return db;
}
