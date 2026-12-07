import { findVariables, resolveRequest, type Variables } from '@/features/environments/variables';
import { activeRows } from '@/features/http/activeRows';
import { applyAuth } from '@/features/http/applyAuth';
import { buildRequestInit, DEFAULT_CONTENT_TYPES } from '@/features/http/buildRequestInit';
import { buildUrl } from '@/features/http/buildUrl';
import type { RequestConfig } from '@/features/http/types';
import { urlWithParams } from '@/features/http/urlParams';
import type { HttpMethod } from '@/types/http';

// Step 1 of every export (cURL, fetch, axios, Python): turn the editor's request into the
// exact request Send would make. Step 2 (in each generator) only "prints" it as code.
// One shared middle step = every language exports the same request, and fixes apply to all.

export type PreparedRequest = {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body: string | undefined;
  // The parsed body when it's valid JSON, so generators can print it as a real object
  // (e.g. Python's json={...}) instead of an escaped string.
  json: unknown;
};

export type ExportOptions = {
  // Replace {{variables}} with their values (runnable) or keep the placeholders (shareable).
  variables?: Variables;
};

const NO_JSON = undefined;

export function prepareExport(
  config: RequestConfig,
  { variables }: ExportOptions = {},
): PreparedRequest {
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

  return {
    method: request.method,
    url,
    headers,
    body,
    json: parseJsonBody(request.bodyType, body),
  };
}

function parseJsonBody(bodyType: RequestConfig['bodyType'], body: string | undefined): unknown {
  if (bodyType !== 'json' || body === undefined) return NO_JSON;
  try {
    return JSON.parse(body);
  } catch {
    return NO_JSON; // invalid JSON: generators fall back to the raw text
  }
}
