import * as SecureStore from 'expo-secure-store';

import type { KeyValue } from '@/types/http';

// Secret variables (tokens, passwords, API keys) are NOT stored in SQLite.
// SQLite is a plain file: anyone with a backup or a rooted phone can open it and read every
// value. SecureStore encrypts values with a key held by the OS (Android Keystore / iOS
// Keychain), so the stored bytes are useless without this app on this phone.
//
// One encrypted entry per environment holds all its secret rows as JSON.
// Keys may only contain letters, digits, ".", "-" and "_", so: "env-secrets.12".

export function secretsKey(environmentId: number): string {
  return `env-secrets.${environmentId}`;
}

export async function loadSecrets(environmentId: number): Promise<KeyValue[]> {
  const json = await SecureStore.getItemAsync(secretsKey(environmentId));
  return json ? (JSON.parse(json) as KeyValue[]) : [];
}

export async function saveSecrets(environmentId: number, rows: KeyValue[]): Promise<void> {
  // Rows with no key are just empty editor lines: don't keep them.
  const kept = rows.filter((row) => row.key.trim() !== '');
  if (kept.length === 0) return deleteSecrets(environmentId);
  // Can reject (e.g. a platform size limit), so callers should catch and tell the user.
  await SecureStore.setItemAsync(secretsKey(environmentId), JSON.stringify(kept));
}

export async function deleteSecrets(environmentId: number): Promise<void> {
  await SecureStore.deleteItemAsync(secretsKey(environmentId));
}
