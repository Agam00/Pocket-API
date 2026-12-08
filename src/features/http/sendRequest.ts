import { resolveRequest, type Variables } from '@/features/environments/variables';

import { applyAuth } from './applyAuth';
import { buildRequestInit } from './buildRequestInit';
import { buildUrl } from './buildUrl';
import { RequestError, type HttpResponse, type RequestConfig } from './types';

export const DEFAULT_TIMEOUT_MS = 30_000;
// Keep only the start of binary bodies: enough for a hex view, without holding a whole file.
export const BINARY_PREVIEW_BYTES = 512;

type SendOptions = {
  signal?: AbortSignal; // lets the caller cancel (the Cancel button)
  timeoutMs?: number;
  variables?: Variables; // values for {{name}} placeholders (the active environment)
};

// Sends one HTTP request and returns the response, whatever its status.
// Throws RequestError only when there is no response: bad input, timeout, cancel, or network failure.
export async function sendRequest(
  config: RequestConfig,
  { signal, timeoutMs = DEFAULT_TIMEOUT_MS, variables = {} }: SendOptions = {},
): Promise<HttpResponse> {
  // 1. Fill in {{variables}}. A placeholder with no value would be sent literally
  //    ("https://{{baseUrl}}/x"), so stop and explain instead.
  const { request: resolved, missing } = resolveRequest(config, variables);
  if (missing.length > 0) {
    const names = missing.map((name) => `{{${name}}}`).join(', ');
    throw new RequestError(
      'unknown-variable',
      `${names} ${missing.length === 1 ? 'has' : 'have'} no value. Add ${missing.length === 1 ? 'it' : 'them'} to the active environment.`,
    );
  }

  // 2. The Auth tab becomes a normal header (or query param).
  const request = applyAuth(resolved);

  // 3. Build and validate everything else. These throw before any network call.
  const url = buildUrl(request.url, request.params);
  const { headers, body } = buildRequestInit(request);

  // 4. Our own controller, aborted by either the timeout or the caller's signal.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort);

  const start = performance.now();
  try {
    if (signal?.aborted) controller.abort();

    // 5. fetch only rejects when there is NO response. A 404 or 500 still resolves.
    const response = await fetch(url, {
      method: request.method,
      headers,
      body,
      signal: controller.signal,
    });

    // 6. Read the body as raw bytes, so we know the exact size.
    const buffer = request.method === 'HEAD' ? new ArrayBuffer(0) : await response.arrayBuffer();
    const durationMs = performance.now() - start;

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, name) => {
      responseHeaders[name] = value;
    });

    const contentType = response.headers.get('content-type') ?? '';
    const isBinary = !isTextContentType(contentType);

    return {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      url,
      headers: responseHeaders,
      contentType,
      bodyText: isBinary ? '' : new TextDecoder().decode(buffer),
      isBinary,
      binaryPreview: isBinary ? new Uint8Array(buffer.slice(0, BINARY_PREVIEW_BYTES)) : undefined,
      durationMs,
      sizeBytes: buffer.byteLength,
    };
  } catch (error) {
    // 7. Turn every failure into a friendly RequestError.
    if (timedOut) {
      throw new RequestError('timeout', `No response after ${timeoutMs / 1000} seconds.`);
    }
    if (controller.signal.aborted) {
      throw new RequestError('cancelled', 'Request cancelled.');
    }
    const reason = error instanceof Error ? error.message : String(error);
    throw new RequestError('network', `Could not reach the server. ${reason}`);
  } finally {
    // 8. Always clean up, success or failure.
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

// JSON, XML, HTML, plain text... anything we can show as text. No content type? Try text.
export function isTextContentType(contentType: string): boolean {
  const type = contentType.toLowerCase();
  if (type === '') return true;
  return (
    type.startsWith('text/') ||
    type.includes('json') ||
    type.includes('xml') ||
    type.includes('javascript') ||
    type.includes('x-www-form-urlencoded')
  );
}
