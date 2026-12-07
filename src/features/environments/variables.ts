import { activeRows } from '@/features/http/activeRows';
import type { RequestConfig } from '@/features/http/types';
import type { KeyValue } from '@/types/http';

// Variables: write {{name}} anywhere in a request; it's replaced by the value from the active
// environment just before sending. Spaces inside the braces are allowed: {{ baseUrl }}.

export type Variables = Record<string, string>;

const VARIABLE = /\{\{\s*([\w.-]+)\s*\}\}/g;

// Enabled rows with a key → { name: value }.
export function variablesFromRows(rows: KeyValue[]): Variables {
  const variables: Variables = {};
  for (const row of activeRows(rows)) variables[row.key.trim()] = row.value;
  return variables;
}

// For showing values on screen: secret ones become "•••". Sending uses the real values.
export function maskSecrets(variables: Variables, secretNames: string[]): Variables {
  const masked = { ...variables };
  for (const name of secretNames) masked[name] = '•••';
  return masked;
}

// "{{baseUrl}}/users/{{id}}" → ["baseUrl", "id"]  (each name once, in order)
export function findVariables(text: string): string[] {
  const names = new Set<string>();
  for (const match of text.matchAll(VARIABLE)) names.add(match[1]);
  return [...names];
}

// Replace every known {{name}}; unknown ones are left as they are and reported in `missing`.
export function resolveText(
  text: string,
  variables: Variables,
): { text: string; missing: string[] } {
  const missing = new Set<string>();
  const result = text.replace(VARIABLE, (whole, name: string) => {
    // hasOwnProperty: only real variables, never built-ins like "toString".
    if (Object.prototype.hasOwnProperty.call(variables, name)) return variables[name];
    missing.add(name);
    return whole;
  });
  return { text: result, missing: [...missing] };
}

// Resolve variables everywhere in a request: URL, params, headers, body, form fields and auth.
// Returns a NEW request (the original, with its {{placeholders}}, is untouched — that's what
// History and Collections keep) plus every variable that had no value.
export function resolveRequest(
  request: RequestConfig,
  variables: Variables,
): { request: RequestConfig; missing: string[] } {
  const missing = new Set<string>();

  function resolve(text: string): string {
    const result = resolveText(text, variables);
    result.missing.forEach((name) => missing.add(name));
    return result.text;
  }

  // Disabled rows aren't sent, so their variables don't need values.
  function resolveRows(rows: KeyValue[]): KeyValue[] {
    return rows.map((row) =>
      row.enabled ? { ...row, key: resolve(row.key), value: resolve(row.value) } : row,
    );
  }

  // Only the fields of the selected auth type are sent, so only those need values.
  function resolveAuth(auth: RequestConfig['auth']): RequestConfig['auth'] {
    switch (auth.type) {
      case 'bearer':
        return { ...auth, token: resolve(auth.token) };
      case 'basic':
        return { ...auth, username: resolve(auth.username), password: resolve(auth.password) };
      case 'api-key':
        return { ...auth, keyName: resolve(auth.keyName), keyValue: resolve(auth.keyValue) };
      case 'none':
        return auth;
    }
  }

  const usesBody = request.bodyType === 'json' || request.bodyType === 'raw';
  const resolved: RequestConfig = {
    ...request,
    url: resolve(request.url),
    params: resolveRows(request.params),
    headers: resolveRows(request.headers),
    body: usesBody ? resolve(request.body) : request.body,
    formFields:
      request.bodyType === 'form-urlencoded' ? resolveRows(request.formFields) : request.formFields,
    auth: resolveAuth(request.auth),
  };

  return { request: resolved, missing: [...missing] };
}
