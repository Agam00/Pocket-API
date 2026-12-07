import type { BodyType } from '@/types/http';

import { normalizeSmartQuotes } from '@/features/typing/textHelpers';

import { activeRows } from './activeRows';
import { RequestError, type RequestConfig } from './types';

export const DEFAULT_CONTENT_TYPES: Record<Exclude<BodyType, 'none'>, string> = {
  json: 'application/json',
  raw: 'text/plain',
  'form-urlencoded': 'application/x-www-form-urlencoded',
};

type BuiltRequest = {
  headers: Record<string, string>;
  body: string | undefined;
};

// Turns the screen's state into the `headers` and `body` that fetch() needs.
export function buildRequestInit(config: RequestConfig): BuiltRequest {
  const headers: Record<string, string> = {};
  for (const row of activeRows(config.headers)) {
    headers[row.key.trim()] = row.value;
  }

  const body = buildBody(config);

  // Label the body with a Content-Type, unless the user already set one.
  // Header names are case-insensitive, so compare in lowercase.
  if (body !== undefined && config.bodyType !== 'none') {
    const hasContentType = Object.keys(headers).some(
      (name) => name.toLowerCase() === 'content-type',
    );
    if (!hasContentType) {
      headers['Content-Type'] = DEFAULT_CONTENT_TYPES[config.bodyType];
    }
  }

  return { headers, body };
}

function buildBody(config: RequestConfig): string | undefined {
  // fetch() refuses to send a body with GET or HEAD, so we leave it out.
  if (config.method === 'GET' || config.method === 'HEAD') {
    return undefined;
  }

  switch (config.bodyType) {
    case 'none':
      return undefined;

    case 'json': {
      if (config.body.trim() === '') return undefined;
      // Phone keyboards may have inserted curly quotes (“ ”). JSON needs straight ones.
      const json = normalizeSmartQuotes(config.body);
      // Catch typos *before* sending, so the user gets a clear message.
      try {
        JSON.parse(json);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error';
        throw new RequestError('invalid-json', `Body is not valid JSON: ${reason}`);
      }
      return json;
    }

    case 'raw':
      return config.body === '' ? undefined : config.body;

    case 'form-urlencoded': {
      const form = new URLSearchParams();
      for (const row of activeRows(config.formFields)) {
        form.append(row.key.trim(), row.value);
      }
      return form.toString(); // "name=Agam&city=New+Delhi"
    }
  }
}
