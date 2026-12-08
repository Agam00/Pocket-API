import type { SQLiteDatabase } from 'expo-sqlite';

import {
  MAX_NAME_LENGTH,
  createCollection,
  listCollections,
  listSavedRequests,
  saveRequest,
} from '@/features/collections/collectionsRepo';
import {
  createEnvironment,
  listEnvironments,
  type Environment,
} from '@/features/environments/environmentsRepo';

import type { BackupData, BackupSummary } from './backupFormat';

// Everything a backup contains, read from the database. (Secrets are in SecureStore, not
// here, so they're never part of a backup.)
export async function exportAll(db: SQLiteDatabase): Promise<BackupData> {
  const collections = await listCollections(db);
  return {
    collections: await Promise.all(
      collections.map(async (collection) => ({
        name: collection.name,
        requests: (await listSavedRequests(db, collection.id))
          .reverse() // oldest first, so an import recreates them in the same order
          .map((saved) => ({ name: saved.name, request: saved.request })),
      })),
    ),
    environments: (await listEnvironments(db)).map((env) => exportEnvironment(env)),
  };
}

export function exportEnvironment(env: Environment): BackupData['environments'][number] {
  return { name: env.name, variables: env.variables };
}

// "Dev" exists → "Dev (imported)" → "Dev (imported 2)"... Never overwrite the user's data.
export function uniqueName(name: string, taken: Set<string>): string {
  const lower = (s: string) => s.toLowerCase();
  const takenLower = new Set([...taken].map(lower));
  if (!takenLower.has(lower(name))) return name;
  for (let n = 1; ; n++) {
    const suffix = n === 1 ? ' (imported)' : ` (imported ${n})`;
    const candidate = name.slice(0, MAX_NAME_LENGTH - suffix.length) + suffix;
    if (!takenLower.has(lower(candidate))) return candidate;
  }
}

// Adds everything from a backup. Existing data is kept; clashing names get "(imported)".
// One transaction: if anything fails halfway, NOTHING is imported (no half-imported mess).
export async function importBackup(
  db: SQLiteDatabase,
  data: BackupData,
  now = Date.now(),
): Promise<BackupSummary> {
  const counts: BackupSummary = { collections: 0, requests: 0, environments: 0 };
  await db.withTransactionAsync(async () => {
    const collectionNames = new Set((await listCollections(db)).map((c) => c.name));
    for (const collection of data.collections) {
      const name = uniqueName(collection.name, collectionNames);
      collectionNames.add(name);
      const id = await createCollection(db, name, now);
      counts.collections += 1;
      for (const [i, saved] of collection.requests.entries()) {
        // +i keeps their order (the list is sorted by created_at).
        await saveRequest(db, id, saved.name.slice(0, MAX_NAME_LENGTH), saved.request, now + i);
        counts.requests += 1;
      }
    }
    const envNames = new Set((await listEnvironments(db)).map((e) => e.name));
    for (const env of data.environments) {
      const name = uniqueName(env.name, envNames);
      envNames.add(name);
      await createEnvironment(db, name, env.variables, now);
      counts.environments += 1;
    }
  });
  return counts;
}
