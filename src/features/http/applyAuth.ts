import type { KeyValue } from '@/types/http';
import { createKeyValue } from '@/types/http';

import type { RequestConfig } from './types';

// The Auth tab is a shortcut: it just adds a header (or a query param) for you.
//   Bearer  → Authorization: Bearer <token>
//   Basic   → Authorization: Basic base64(username:password)
//   API key → <name>: <value>   (header)   or   ?<name>=<value>   (query param)
// Runs at send time, AFTER {{variables}} are resolved, on a copy of the request.

// "Basic" auth is base64 of "username:password". btoa() only accepts Latin-1 characters,
// so encode to UTF-8 bytes first (otherwise a password like "pässwörd" would crash).
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

// The extra header/param the Auth tab produces, or null when there's nothing to add.
export function authEntry(
  auth: RequestConfig['auth'],
): { in: 'header' | 'query'; key: string; value: string } | null {
  switch (auth.type) {
    case 'bearer':
      return auth.token.trim()
        ? { in: 'header', key: 'Authorization', value: `Bearer ${auth.token.trim()}` }
        : null;
    case 'basic':
      return auth.username || auth.password
        ? {
            in: 'header',
            key: 'Authorization',
            value: `Basic ${toBase64(`${auth.username}:${auth.password}`)}`,
          }
        : null;
    case 'api-key':
      return auth.keyName.trim()
        ? { in: auth.keyIn, key: auth.keyName.trim(), value: auth.keyValue }
        : null;
    case 'none':
      return null;
  }
}

// Same name, any case: "authorization" and "Authorization" are the same header.
function withoutKey(rows: KeyValue[], key: string, caseSensitive: boolean): KeyValue[] {
  const same = (a: string) =>
    caseSensitive ? a.trim() === key : a.trim().toLowerCase() === key.toLowerCase();
  return rows.filter((row) => !(row.enabled && same(row.key)));
}

// Returns a NEW request with the auth added. The Auth tab wins over a row with the same
// name in Headers/Params (it's the more specific choice), so we drop that row first.
export function applyAuth(request: RequestConfig): RequestConfig {
  const entry = authEntry(request.auth);
  if (!entry) return request;

  const row = { ...createKeyValue(), key: entry.key, value: entry.value };
  if (entry.in === 'header') {
    return { ...request, headers: [...withoutKey(request.headers, entry.key, false), row] };
  }
  // Query param names ARE case-sensitive (?Key and ?key are different).
  return { ...request, params: [...withoutKey(request.params, entry.key, true), row] };
}

// For the Auth panel's note: does the Headers/Params tab already set what auth will replace?
export function authOverrides(request: Pick<RequestConfig, 'auth' | 'headers' | 'params'>) {
  const entry = authEntry(request.auth);
  if (!entry) return null;
  const rows = entry.in === 'header' ? request.headers : request.params;
  const clash = rows.some(
    (row) =>
      row.enabled &&
      (entry.in === 'header'
        ? row.key.trim().toLowerCase() === entry.key.toLowerCase()
        : row.key.trim() === entry.key),
  );
  return clash ? entry : null;
}
