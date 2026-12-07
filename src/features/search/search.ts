import type { HistoryEntry } from '@/features/history/historyRepo';

// Search rules used everywhere in the app:
//   - case doesn't matter ("POST" = "post")
//   - several words must ALL match, in any order and anywhere:
//       "post users 404" finds  POST https://api.dev/users → 404

// "  POST  users " → ["post", "users"]
export function searchWords(query: string): string[] {
  return [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))];
}

export function matchesWords(text: string, words: string[]): boolean {
  const haystack = text.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

// ---------- History (filtered in memory) ----------

export const HISTORY_FILTERS = ['all', 'success', 'errors'] as const;
export type HistoryFilter = (typeof HISTORY_FILTERS)[number];

// 1xx–3xx = success. 4xx/5xx and "no response at all" (timeout, network) = errors.
export function isErrorEntry(entry: HistoryEntry): boolean {
  return entry.status === null || entry.status >= 400;
}

// Everything you might type to find an entry: method, URL, status code or error kind.
function historyText(entry: HistoryEntry): string {
  return `${entry.request.method} ${entry.request.url} ${entry.status ?? entry.errorKind ?? ''}`;
}

export function filterHistory(
  entries: HistoryEntry[],
  query: string,
  filter: HistoryFilter = 'all',
): HistoryEntry[] {
  const words = searchWords(query);
  return entries.filter(
    (entry) =>
      (filter === 'all' || (filter === 'errors') === isErrorEntry(entry)) &&
      (words.length === 0 || matchesWords(historyText(entry), words)),
  );
}

// ---------- SQL LIKE helpers (for searching inside the database) ----------

// In LIKE, % means "anything" and _ means "any one character". A user searching for "50%"
// or "user_id" means the literal characters, so escape them (with \, declared by ESCAPE '\').
export function escapeLike(word: string): string {
  return word.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// Builds:  (col1 LIKE ? ESCAPE '\' OR col2 LIKE ? ...) AND (...next word...)
// The words go in as ? parameters, never glued into the SQL (SQL injection, see 4.1).
export function likeClause(words: string[], columns: string[]): { sql: string; args: string[] } {
  if (words.length === 0) return { sql: '1', args: [] }; // "1" = true: matches everything
  const perWord = `(${columns.map((column) => `${column} LIKE ? ESCAPE '\\'`).join(' OR ')})`;
  return {
    sql: words.map(() => perWord).join(' AND '),
    args: words.flatMap((word) => columns.map(() => `%${escapeLike(word)}%`)),
  };
}
