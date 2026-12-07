import { findVariables, resolveRequest, type Variables } from '@/features/environments/variables';
import { activeRows } from '@/features/http/activeRows';
import { applyAuth } from '@/features/http/applyAuth';
import { buildRequestInit, DEFAULT_CONTENT_TYPES } from '@/features/http/buildRequestInit';
import { buildUrl } from '@/features/http/buildUrl';
import type { RequestConfig } from '@/features/http/types';
import { urlWithParams } from '@/features/http/urlParams';

// The opposite direction: turn a request into a curl command you can paste in a terminal,
// a bug report or a chat message. It builds the request exactly like Send does.

// Wrap in single quotes unless the word is "safe". Inside single quotes nothing is special,
// except ' itself, which becomes '\''  (close quote, escaped quote, open quote again).
export function shellQuote(word: string): string {
  if (/^[\w@%+=:,./-]+$/.test(word)) return word;
  return `'${word.replace(/'/g, `'\\''`)}'`;
}

export type CurlExportOptions = {
  // Replace {{variables}} with their values (runnable) or keep the placeholders (shareable).
  variables?: Variables;
};

export function toCurl(config: RequestConfig, { variables }: CurlExportOptions = {}): string {
  // Unknown variables stay as {{name}}: an export should never fail.
  const request = applyAuth(variables ? resolveRequest(config, variables).request : config);

  // A URL that still has {{placeholders}} isn't a real URL yet, so don't validate it
  // (validation would add https:// and lowercase "{{baseUrl}}"). Just add the params.
  let url: string;
  if (findVariables(request.url).length > 0) {
    url = urlWithParams(request.url, request.params);
  } else {
    try {
      url = buildUrl(request.url, request.params);
    } catch {
      url = request.url; // invalid URL: export it as typed
    }
  }

  // Same headers and body as Send (including the default Content-Type).
  let headers: Record<string, string>;
  let body: string | undefined;
  try {
    const built = buildRequestInit(request);
    headers = built.headers;
    body = built.body;
  } catch {
    // Invalid JSON body: export what was typed, still labelled as JSON, so the server's
    // error message (not a missing header) tells you what's wrong.
    headers = Object.fromEntries(
      activeRows(request.headers).map((row) => [row.key.trim(), row.value]),
    );
    const canHaveBody = request.method !== 'GET' && request.method !== 'HEAD';
    body = canHaveBody && request.body ? request.body : undefined;
    const hasContentType = Object.keys(headers).some((k) => k.toLowerCase() === 'content-type');
    if (body !== undefined && request.bodyType !== 'none' && !hasContentType) {
      headers['Content-Type'] = DEFAULT_CONTENT_TYPES[request.bodyType];
    }
  }

  const parts = ['curl'];
  if (request.method === 'HEAD') parts.push('--head');
  else if (request.method !== 'GET' || body !== undefined) parts.push(`-X ${request.method}`);
  parts.push(shellQuote(url));
  for (const [name, value] of Object.entries(headers)) {
    parts.push(`-H ${shellQuote(`${name}: ${value}`)}`);
  }
  if (body !== undefined) parts.push(`--data-raw ${shellQuote(body)}`);

  // Short command: one line. Longer: one option per line, easier to read and edit.
  return parts.join(parts.length <= 2 ? ' ' : ' \\\n  ');
}
