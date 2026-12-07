import type { SQLiteDatabase } from 'expo-sqlite';

import type { KeyValue } from '@/types/http';

// All SQL for environments (repository pattern).

export type Environment = {
  id: number;
  name: string;
  variables: KeyValue[]; // edited with the same KeyValueEditor as params and headers
  createdAt: number;
};

type EnvironmentRow = { id: number; name: string; variables_json: string; created_at: number };

export function rowToEnvironment(row: EnvironmentRow): Environment {
  return {
    id: row.id,
    name: row.name,
    variables: JSON.parse(row.variables_json) as KeyValue[],
    createdAt: row.created_at,
  };
}

export async function listEnvironments(db: SQLiteDatabase): Promise<Environment[]> {
  const rows = await db.getAllAsync<EnvironmentRow>(
    'SELECT * FROM environments ORDER BY name COLLATE NOCASE',
  );
  return rows.map(rowToEnvironment);
}

export async function getEnvironment(db: SQLiteDatabase, id: number): Promise<Environment | null> {
  const row = await db.getFirstAsync<EnvironmentRow>('SELECT * FROM environments WHERE id = ?', id);
  return row ? rowToEnvironment(row) : null;
}

export async function createEnvironment(
  db: SQLiteDatabase,
  name: string,
  variables: KeyValue[] = [],
  now = Date.now(),
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO environments (name, variables_json, created_at) VALUES (?, ?, ?)',
    name.trim(),
    JSON.stringify(variables),
    now,
  );
  return result.lastInsertRowId;
}

export async function updateEnvironment(
  db: SQLiteDatabase,
  id: number,
  changes: { name: string; variables: KeyValue[] },
): Promise<void> {
  await db.runAsync(
    'UPDATE environments SET name = ?, variables_json = ? WHERE id = ?',
    changes.name.trim(),
    JSON.stringify(changes.variables),
    id,
  );
}

export async function deleteEnvironment(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM environments WHERE id = ?', id);
}
