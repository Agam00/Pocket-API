import type { KeyValue } from '@/types/http';

// Rows that should be sent: ticked and with a key.
export function activeRows(rows: KeyValue[]): KeyValue[] {
  return rows.filter((row) => row.enabled && row.key.trim() !== '');
}
