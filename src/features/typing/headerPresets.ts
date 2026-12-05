import { createKeyValue, type KeyValue } from '@/types/http';

// Header names people type most often, for autocomplete.
export const COMMON_HEADERS = [
  'Accept',
  'Accept-Encoding',
  'Accept-Language',
  'Authorization',
  'Cache-Control',
  'Content-Type',
  'Cookie',
  'If-None-Match',
  'Origin',
  'Referer',
  'User-Agent',
  'X-API-Key',
  'X-Requested-With',
] as const;

// One tap adds a group of headers.
export const HEADER_PRESETS: { label: string; headers: [string, string][] }[] = [
  {
    label: 'JSON',
    headers: [
      ['Content-Type', 'application/json'],
      ['Accept', 'application/json'],
    ],
  },
  { label: 'Bearer token', headers: [['Authorization', 'Bearer ']] },
  { label: 'API key', headers: [['X-API-Key', '']] },
  { label: 'No cache', headers: [['Cache-Control', 'no-cache']] },
];

// "con" → ["Content-Type"]. Case-insensitive; the exact name already typed isn't suggested.
export function suggestHeaderNames(input: string, max = 4): string[] {
  const query = input.trim().toLowerCase();
  if (query === '') return [];
  return COMMON_HEADERS.filter((name) => {
    const lower = name.toLowerCase();
    return lower.startsWith(query) && lower !== query;
  }).slice(0, max);
}

// Add the preset's headers. If a header with the same name (any case) already exists,
// update its value instead of adding a duplicate. Fills an empty last row first.
export function applyHeaderPreset(rows: KeyValue[], headers: [string, string][]): KeyValue[] {
  let result = rows.filter((row) => !(row.key.trim() === '' && row.value.trim() === ''));
  for (const [key, value] of headers) {
    const existing = result.find((row) => row.key.trim().toLowerCase() === key.toLowerCase());
    if (existing) {
      result = result.map((row) =>
        row.id === existing.id ? { ...row, key, value, enabled: true } : row,
      );
    } else {
      result = [...result, { ...createKeyValue(), key, value }];
    }
  }
  return result;
}
