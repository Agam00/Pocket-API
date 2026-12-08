import type { RequestConfig } from '@/features/http/types';
import {
  AUTH_TYPES,
  BODY_TYPES,
  CHECK_OPERATORS,
  CHECK_TARGETS,
  HTTP_METHODS,
  createCheck,
  createKeyValue,
  type Auth,
  type Check,
  type HttpMethod,
  type KeyValue,
} from '@/types/http';

// The backup file: collections (with their saved requests) and environments, as JSON.
// Secrets are NEVER in it: they live in SecureStore and stay on this phone.
//
// A backup file is UNTRUSTED INPUT when imported: it may come from an older or newer app
// version, be edited by hand, or not be ours at all. So parseBackup checks everything and
// rebuilds clean objects; it never passes the file's data straight to the database.

export const BACKUP_APP = 'pocket-api';
export const BACKUP_VERSION = 1; // bump when the format changes; old files must still import

export type BackupData = {
  collections: { name: string; requests: { name: string; request: RequestConfig }[] }[];
  environments: { name: string; variables: KeyValue[] }[];
};

export type BackupFile = BackupData & { app: string; version: number; exportedAt: string };

export function createBackup(data: BackupData, now = new Date()): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), ...data };
}

// The date in the file name is the user's LOCAL date. (toISOString() is UTC: at 2 am in
// India it's still "yesterday" in UTC, so the file would get the wrong date.)
export function backupFileName(kind: 'backup' | 'environment', now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return `pocket-api-${kind}-${date}.json`;
}

export type BackupSummary = { collections: number; requests: number; environments: number };

export function summarize(data: BackupData): BackupSummary {
  return {
    collections: data.collections.length,
    requests: data.collections.reduce((sum, c) => sum + c.requests.length, 0),
    environments: data.environments.length,
  };
}

// ---------- Parsing (with validation) ----------

type Result = { ok: true; data: BackupData } | { ok: false; error: string };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

// Rows get NEW ids: ids from a file could clash with rows already in the app.
function cleanRows(value: unknown): KeyValue[] {
  return list(value)
    .filter(isObject)
    .map((row) => ({
      ...createKeyValue(),
      key: text(row.key),
      value: text(row.value),
      enabled: row.enabled !== false,
    }));
}

const oneOf = <T extends string>(allowed: readonly T[], v: unknown, fallback: T): T =>
  (allowed as readonly unknown[]).includes(v) ? (v as T) : fallback;

function cleanAuth(value: unknown): Auth {
  const a = isObject(value) ? value : {};
  return {
    type: oneOf(AUTH_TYPES, a.type, 'none'),
    token: text(a.token),
    username: text(a.username),
    password: text(a.password),
    keyName: text(a.keyName),
    keyValue: text(a.keyValue),
    keyIn: oneOf(['header', 'query'] as const, a.keyIn, 'header'),
  };
}

function cleanChecks(value: unknown): Check[] {
  return list(value)
    .filter(isObject)
    .map((c) =>
      createCheck({
        enabled: c.enabled !== false,
        target: oneOf(CHECK_TARGETS, c.target, 'status'),
        property: text(c.property),
        operator: oneOf(CHECK_OPERATORS, c.operator, 'equals'),
        expected: text(c.expected),
      }),
    );
}

// Every field is checked and rebuilt; unknown fields in the file are simply ignored.
function cleanRequest(value: unknown): RequestConfig | null {
  if (!isObject(value)) return null;
  const method = text(value.method, 'GET').toUpperCase();
  if (!(HTTP_METHODS as readonly string[]).includes(method)) return null;
  return {
    method: method as HttpMethod,
    url: text(value.url),
    params: cleanRows(value.params),
    headers: cleanRows(value.headers),
    bodyType: oneOf(BODY_TYPES, value.bodyType, 'none'),
    body: text(value.body),
    formFields: cleanRows(value.formFields),
    auth: cleanAuth(value.auth),
    checks: cleanChecks(value.checks),
  };
}

export function parseBackup(json: string): Result {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: "This file isn't valid JSON." };
  }
  if (!isObject(raw) || raw.app !== BACKUP_APP) {
    return { ok: false, error: "This isn't a Pocket API backup file." };
  }
  if (typeof raw.version !== 'number' || raw.version > BACKUP_VERSION) {
    return {
      ok: false,
      error: 'This backup was made by a newer version of Pocket API. Update the app first.',
    };
  }

  const collections = list(raw.collections)
    .filter(isObject)
    .map((c) => ({
      name: text(c.name).trim(),
      requests: list(c.requests)
        .filter(isObject)
        .map((r) => ({ name: text(r.name).trim() || 'Request', request: cleanRequest(r.request) }))
        .filter((r): r is { name: string; request: RequestConfig } => r.request !== null),
    }))
    .filter((c) => c.name !== '');

  const environments = list(raw.environments)
    .filter(isObject)
    .map((e) => ({ name: text(e.name).trim(), variables: cleanRows(e.variables) }))
    .filter((e) => e.name !== '');

  if (collections.length === 0 && environments.length === 0) {
    return { ok: false, error: 'This backup is empty.' };
  }
  return { ok: true, data: { collections, environments } };
}
