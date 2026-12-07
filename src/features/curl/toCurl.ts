import { prepareExport, type ExportOptions } from '@/features/codegen/prepareExport';
import type { RequestConfig } from '@/features/http/types';

// The opposite direction of parseCurl: turn a request into a curl command you can paste in a
// terminal, a bug report or a chat message. prepareExport builds the request exactly like
// Send does; this file only prints it in curl's syntax.

// Wrap in single quotes unless the word is "safe". Inside single quotes nothing is special,
// except ' itself, which becomes '\''  (close quote, escaped quote, open quote again).
export function shellQuote(word: string): string {
  if (/^[\w@%+=:,./-]+$/.test(word)) return word;
  return `'${word.replace(/'/g, `'\\''`)}'`;
}

export type CurlExportOptions = ExportOptions;

export function toCurl(config: RequestConfig, options: CurlExportOptions = {}): string {
  const { method, url, headers, body } = prepareExport(config, options);

  const parts = ['curl'];
  if (method === 'HEAD') parts.push('--head');
  else if (method !== 'GET' || body !== undefined) parts.push(`-X ${method}`);
  parts.push(shellQuote(url));
  for (const [name, value] of Object.entries(headers)) {
    parts.push(`-H ${shellQuote(`${name}: ${value}`)}`);
  }
  if (body !== undefined) parts.push(`--data-raw ${shellQuote(body)}`);

  // Short command: one line. Longer: one option per line, easier to read and edit.
  return parts.join(parts.length <= 2 ? ' ' : ' \\\n  ');
}
