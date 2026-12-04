import { buildRequestInit } from './buildRequestInit';
import { buildUrl } from './buildUrl';
import { RequestError, type HttpResponse, type RequestConfig } from './types';

export const DEFAULT_TIMEOUT_MS = 30_000;

type SendOptions = {
  signal?: AbortSignal; // lets the caller cancel (the Cancel button)
  timeoutMs?: number;
};

// Sends one HTTP request and returns the response, whatever its status.
// Throws RequestError only when there is no response: bad input, timeout, cancel, or network failure.
export async function sendRequest(
  config: RequestConfig,
  { signal, timeoutMs = DEFAULT_TIMEOUT_MS }: SendOptions = {},
): Promise<HttpResponse> {
  // 1. Build and validate everything first. These throw before any network call.
  const url = buildUrl(config.url, config.params);
  const { headers, body } = buildRequestInit(config);

  // 2. Our own controller, aborted by either the timeout or the caller's signal.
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

    // 3. fetch only rejects when there is NO response. A 404 or 500 still resolves.
    const response = await fetch(url, {
      method: config.method,
      headers,
      body,
      signal: controller.signal,
    });

    // 4. Read the body as raw bytes, so we know the exact size.
    const buffer = config.method === 'HEAD' ? new ArrayBuffer(0) : await response.arrayBuffer();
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
      durationMs,
      sizeBytes: buffer.byteLength,
    };
  } catch (error) {
    // 5. Turn every failure into a friendly RequestError.
    if (timedOut) {
      throw new RequestError('timeout', `No response after ${timeoutMs / 1000} seconds.`);
    }
    if (controller.signal.aborted) {
      throw new RequestError('cancelled', 'Request cancelled.');
    }
    const reason = error instanceof Error ? error.message : String(error);
    throw new RequestError('network', `Could not reach the server. ${reason}`);
  } finally {
    // 6. Always clean up, success or failure.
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
