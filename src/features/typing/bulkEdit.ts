import { createKeyValue, type KeyValue } from '@/types/http';

// Bulk edit: key-value rows ⇄ plain text, one row per line.
//
//   Accept: application/json
//   Authorization: Bearer {{token}}
//   # X-Debug: 1          ← "#" (or "//") at the start = a disabled row
//
// Lets you paste a block of headers from browser DevTools or API docs in one go.

const DISABLED_PREFIX = /^\s*(#|\/\/)\s?/;

// Rows → text. Rows with no key AND no value are just empty editor lines: skipped.
export function rowsToText(rows: KeyValue[]): string {
  return rows
    .filter((row) => row.key.trim() !== '' || row.value !== '')
    .map((row) => `${row.enabled ? '' : '# '}${row.key}: ${row.value}`)
    .join('\n');
}

// Splits "key: value" at the FIRST separator, so values may contain ":" or "="
// ("Authorization: Bearer a:b", "url: https://x.dev"). Without ":", "key=value" works too
// (handy for query params). Without either, the whole line is the key.
function splitLine(line: string): { key: string; value: string } {
  const colon = line.indexOf(':');
  const equals = line.indexOf('=');
  const at = colon !== -1 ? colon : equals;
  if (at === -1) return { key: line.trim(), value: '' };
  return { key: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
}

// Text → rows. Blank lines are ignored. Row ids are reused by position when possible, so
// React keeps the same row components (and switching modes doesn't "flash" the list).
export function textToRows(text: string, previous: KeyValue[] = []): KeyValue[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  return lines.map((line, index) => {
    const disabled = DISABLED_PREFIX.test(line);
    const { key, value } = splitLine(line.replace(DISABLED_PREFIX, ''));
    const id = previous[index]?.id ?? createKeyValue().id;
    return { id, key, value, enabled: !disabled };
  });
}
