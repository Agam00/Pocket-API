// Types for the small part of Node's built-in SQLite that testDb.ts uses.
// We don't add all of @types/node to the project on purpose: app code runs on a phone, and
// Node-only APIs (Buffer, fs, process...) would type-check fine but crash there.
declare module 'node:sqlite' {
  type SQLValue = null | number | bigint | string | Uint8Array;

  interface StatementSync {
    run(...params: SQLValue[]): { lastInsertRowid: number | bigint; changes: number | bigint };
    get(...params: SQLValue[]): Record<string, SQLValue> | undefined;
    all(...params: SQLValue[]): Record<string, SQLValue>[];
  }

  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }
}
