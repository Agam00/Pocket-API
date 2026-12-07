import { createKeyValue, type KeyValue } from '@/types/http';

import { activeRows } from './activeRows';

// Keeps the URL bar and the Params tab in sync, both ways (like Postman).
//
// Rows hold *readable* text ("a b"). The URL bar shows readable text too, except the few
// characters that would break the query: % & = # + are written as %25 %26 %3D %23 %2B.
// Real encoding for the network happens later, in buildUrl().

type SplitUrl = { base: string; query: string; hash: string };

// "api.com/x?a=1#top" → { base: "api.com/x", query: "a=1", hash: "#top" }
export function splitUrl(url: string): SplitUrl {
  const hashIndex = url.indexOf('#');
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);

  const queryIndex = withoutHash.indexOf('?');
  if (queryIndex === -1) return { base: withoutHash, query: '', hash };
  return {
    base: withoutHash.slice(0, queryIndex),
    query: withoutHash.slice(queryIndex + 1),
    hash,
  };
}

// "a=1&b=x%26y" → [{ key: "a", value: "1" }, { key: "b", value: "x&y" }]
export function parseQuery(query: string): { key: string; value: string }[] {
  return query
    .split('&')
    .filter((part) => part !== '')
    .map((part) => {
      const equals = part.indexOf('=');
      const rawKey = equals === -1 ? part : part.slice(0, equals);
      const rawValue = equals === -1 ? '' : part.slice(equals + 1);
      return { key: decodePart(rawKey), value: decodePart(rawValue) };
    });
}

// The URL bar changed → rebuild the rows. Unticked rows aren't in the URL, so keep them.
export function paramsFromUrl(url: string, currentRows: KeyValue[]): KeyValue[] {
  const pairs = parseQuery(splitUrl(url).query);
  const enabledRows = currentRows.filter((row) => row.enabled);
  const disabledRows = currentRows.filter((row) => !row.enabled);

  const fromUrl = pairs.map((pair, index) => ({
    // Reuse the old row's id at the same position, so React keeps the same input (and focus).
    ...(enabledRows[index] ?? createKeyValue()),
    key: pair.key,
    value: pair.value,
    enabled: true,
  }));

  return [...fromUrl, ...disabledRows];
}

// The rows changed → rewrite the query part of the URL bar.
export function urlWithParams(url: string, rows: KeyValue[]): string {
  const { base, hash } = splitUrl(url);
  const query = activeRows(rows)
    .map((row) =>
      row.value === '' ? encodePart(row.key) : `${encodePart(row.key)}=${encodePart(row.value)}`,
    )
    .join('&');
  return query === '' ? `${base}${hash}` : `${base}?${query}${hash}`;
}

function encodePart(text: string): string {
  return text.replace(/[%&=#+]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

function decodePart(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text; // a lone "%" while typing isn't valid encoding, so keep it as typed
  }
}
