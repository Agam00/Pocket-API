import type { KeyValue } from '@/types/http';

import { activeRows } from './activeRows';
import { RequestError } from './types';
import { splitUrl } from './urlParams';

// "api.example.com/users" + [page=2] → "https://api.example.com/users?page=2"
//
// The Params rows are the single source of truth for the query: any "?..." already in the URL
// bar is dropped and rebuilt from the rows (they are kept in sync, so nothing is lost).
// The "#hash" is dropped too: it never goes to the server.
export function buildUrl(rawUrl: string, params: KeyValue[]): string {
  let input = splitUrl(rawUrl.trim()).base;
  if (input === '') {
    throw new RequestError('invalid-url', 'Enter a URL first.');
  }

  // No "http://" or "https://"? Assume https, like a browser does.
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(input)) {
    input = `https://${input}`;
  }

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new RequestError('invalid-url', `"${rawUrl.trim()}" is not a valid URL.`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new RequestError('invalid-url', 'Only http:// and https:// URLs are supported.');
  }

  // searchParams encodes special characters for us: "a b" → "a+b", "&" → "%26".
  for (const row of activeRows(params)) {
    url.searchParams.append(row.key.trim(), row.value);
  }

  return url.toString();
}
