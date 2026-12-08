import { BINARY_PREVIEW_BYTES, isTextContentType, sendRequest } from '../sendRequest';
import { NO_AUTH } from '@/types/http';

import { makeConfig } from '../__fixtures__/requests';

// A fake fetch Response with just what sendRequest reads.
function fakeResponse(status: number, body: string, headers: Record<string, string> = {}) {
  const bytes = new TextEncoder().encode(body);
  const lowerCased = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    status,
    statusText: status === 200 ? 'OK' : status === 404 ? 'Not Found' : '',
    ok: status >= 200 && status < 300,
    headers: {
      get: (name: string) => lowerCased.get(name.toLowerCase()) ?? null,
      forEach: (callback: (value: string, name: string) => void) => lowerCased.forEach(callback),
    },
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
  };
}

// A fetch that never answers on its own. It only rejects when its signal is aborted, like the real one.
function hangingFetch(_url: string, init: { signal: AbortSignal }) {
  return new Promise((_resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(new Error('aborted')));
  });
}

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('sendRequest', () => {
  it('keeps only the first 512 bytes of a binary body (for the hex view)', async () => {
    const big = 'x'.repeat(2000);
    fetchMock.mockResolvedValue(fakeResponse(200, big, { 'Content-Type': 'image/png' }));
    const response = await sendRequest(makeConfig());
    expect(response.isBinary).toBe(true);
    expect(response.sizeBytes).toBe(2000);
    expect(response.binaryPreview).toHaveLength(BINARY_PREVIEW_BYTES);
  });

  it('has no binary preview for text bodies', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, '{}', { 'Content-Type': 'application/json' }));
    expect((await sendRequest(makeConfig())).binaryPreview).toBeUndefined();
  });

  it('calls fetch with the built URL, method, headers and body', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(201, '{"id":1}', { 'Content-Type': 'application/json' }),
    );

    await sendRequest(
      makeConfig({
        method: 'POST',
        url: 'api.example.com/posts',
        bodyType: 'json',
        body: '{"title":"hi"}',
      }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example.com/posts');
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"title":"hi"}',
    });
    expect(init.signal).toBeDefined();
  });

  it('returns status, headers, text body and byte size', async () => {
    fetchMock.mockResolvedValue(
      fakeResponse(200, '{"name":"é"}', { 'Content-Type': 'application/json' }),
    );

    const response = await sendRequest(makeConfig());

    expect(response).toMatchObject({
      status: 200,
      ok: true,
      contentType: 'application/json',
      headers: { 'content-type': 'application/json' },
      bodyText: '{"name":"é"}',
      isBinary: false,
      sizeBytes: 13, // "é" is 1 character but 2 bytes
    });
    expect(response.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('returns a 404 as a normal response, not an error', async () => {
    fetchMock.mockResolvedValue(fakeResponse(404, '{}', { 'Content-Type': 'application/json' }));

    const response = await sendRequest(makeConfig());

    expect(response.status).toBe(404);
    expect(response.ok).toBe(false);
  });

  it('does not decode binary bodies', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, 'PNGDATA', { 'Content-Type': 'image/png' }));

    const response = await sendRequest(makeConfig());

    expect(response.isBinary).toBe(true);
    expect(response.bodyText).toBe('');
    expect(response.sizeBytes).toBe(7);
  });

  it('does not call fetch when the input is invalid', async () => {
    await expect(
      sendRequest(makeConfig({ method: 'POST', bodyType: 'json', body: '{bad' })),
    ).rejects.toMatchObject({ kind: 'invalid-json' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('turns a failed fetch into a network error', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    await expect(sendRequest(makeConfig())).rejects.toMatchObject({
      kind: 'network',
      message: 'Could not reach the server. Network request failed',
    });
  });

  it('times out with a friendly error', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(hangingFetch);

    const promise = sendRequest(makeConfig(), { timeoutMs: 5000 });
    jest.advanceTimersByTime(5000);

    await expect(promise).rejects.toMatchObject({
      kind: 'timeout',
      message: 'No response after 5 seconds.',
    });
  });

  it('is cancelled when the caller aborts', async () => {
    fetchMock.mockImplementation(hangingFetch);
    const controller = new AbortController();

    const promise = sendRequest(makeConfig(), { signal: controller.signal });
    controller.abort();

    await expect(promise).rejects.toMatchObject({ kind: 'cancelled' });
  });
});

describe('isTextContentType', () => {
  it.each([
    ['application/json; charset=utf-8', true],
    ['text/html', true],
    ['application/xml', true],
    ['application/problem+json', true],
    ['', true],
    ['image/png', false],
    ['application/octet-stream', false],
    ['application/pdf', false],
  ])('%s → %s', (contentType, expected) => {
    expect(isTextContentType(contentType)).toBe(expected);
  });
});

describe('sendRequest — environment variables', () => {
  it('fills in {{variables}} before sending', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, '{}', { 'Content-Type': 'application/json' }));

    await sendRequest(
      makeConfig({
        url: '{{baseUrl}}/users',
        headers: [{ id: 'h', key: 'Authorization', value: 'Bearer {{token}}', enabled: true }],
      }),
      { variables: { baseUrl: 'https://api.dev.com', token: 'abc' } },
    );

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.dev.com/users');
    expect(init.headers).toEqual({ Authorization: 'Bearer abc' });
  });

  it('refuses to send with an unknown variable, and says which one', async () => {
    await expect(sendRequest(makeConfig({ url: '{{baseUrl}}/users' }))).rejects.toMatchObject({
      kind: 'unknown-variable',
      message: '{{baseUrl}} has no value. Add it to the active environment.',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the Auth tab as a header, after resolving its {{variables}}', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, 'ok'));
    await sendRequest(makeConfig({ auth: { ...NO_AUTH, type: 'bearer', token: '{{token}}' } }), {
      variables: { token: 'secret-1' },
    });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ Authorization: 'Bearer secret-1' });
  });

  it('sends an API key as a query param', async () => {
    fetchMock.mockResolvedValue(fakeResponse(200, 'ok'));
    await sendRequest(
      makeConfig({
        auth: { ...NO_AUTH, type: 'api-key', keyName: 'api_key', keyValue: 'k', keyIn: 'query' },
      }),
    );
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.com/items?api_key=k');
  });
});
