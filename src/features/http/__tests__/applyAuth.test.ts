import { NO_AUTH, type Auth } from '@/types/http';

import { applyAuth, authEntry, authOverrides, toBase64 } from '../applyAuth';
import { makeConfig, row } from '../__fixtures__/requests';

const auth = (changes: Partial<Auth>): Auth => ({ ...NO_AUTH, ...changes });

describe('toBase64', () => {
  it('encodes ASCII like btoa', () => {
    expect(toBase64('user:pass')).toBe('dXNlcjpwYXNz');
  });

  it('encodes non-Latin characters as UTF-8 instead of crashing', () => {
    // "ä" is 2 bytes in UTF-8 (0xC3 0xA4). Checked against Node's Buffer.
    expect(toBase64('ä:€')).toBe('w6Q64oKs');
  });
});

describe('authEntry', () => {
  it('returns null for no auth', () => {
    expect(authEntry(NO_AUTH)).toBeNull();
  });

  it('builds a Bearer header (trimmed token)', () => {
    expect(authEntry(auth({ type: 'bearer', token: ' abc ' }))).toEqual({
      in: 'header',
      key: 'Authorization',
      value: 'Bearer abc',
    });
  });

  it('skips Bearer with an empty token', () => {
    expect(authEntry(auth({ type: 'bearer', token: '  ' }))).toBeNull();
  });

  it('builds a Basic header from username:password', () => {
    expect(authEntry(auth({ type: 'basic', username: 'user', password: 'pass' }))?.value).toBe(
      'Basic dXNlcjpwYXNz',
    );
  });

  it('builds an API key for a header or a query param', () => {
    const key = auth({ type: 'api-key', keyName: 'x-api-key', keyValue: 'k1' });
    expect(authEntry(key)).toEqual({ in: 'header', key: 'x-api-key', value: 'k1' });
    expect(authEntry({ ...key, keyIn: 'query' })?.in).toBe('query');
  });

  it('skips an API key with no name', () => {
    expect(authEntry(auth({ type: 'api-key', keyValue: 'k1' }))).toBeNull();
  });
});

describe('applyAuth', () => {
  it('leaves the request untouched when there is no auth', () => {
    const request = makeConfig();
    expect(applyAuth(request)).toBe(request);
  });

  it('adds the header without changing the original request', () => {
    const request = makeConfig({ auth: auth({ type: 'bearer', token: 't' }) });
    const result = applyAuth(request);
    expect(result.headers.map((h) => [h.key, h.value])).toEqual([['Authorization', 'Bearer t']]);
    expect(request.headers).toEqual([]);
  });

  it('replaces an Authorization header from the Headers tab (any case)', () => {
    const request = makeConfig({
      headers: [row('authorization', 'old'), row('Accept', 'application/json')],
      auth: auth({ type: 'bearer', token: 'new' }),
    });
    expect(applyAuth(request).headers.map((h) => [h.key, h.value])).toEqual([
      ['Accept', 'application/json'],
      ['Authorization', 'Bearer new'],
    ]);
  });

  it('keeps a disabled header with the same name (it is not sent anyway)', () => {
    const request = makeConfig({
      headers: [row('Authorization', 'old', false)],
      auth: auth({ type: 'bearer', token: 'new' }),
    });
    expect(applyAuth(request).headers).toHaveLength(2);
  });

  it('adds an API key as a query param', () => {
    const request = makeConfig({
      params: [row('api_key', 'old'), row('page', '1')],
      auth: auth({ type: 'api-key', keyName: 'api_key', keyValue: 'k', keyIn: 'query' }),
    });
    expect(applyAuth(request).params.map((p) => [p.key, p.value])).toEqual([
      ['page', '1'],
      ['api_key', 'k'],
    ]);
  });
});

describe('authOverrides', () => {
  it('reports a clash with the Headers tab', () => {
    const request = makeConfig({
      headers: [row('Authorization', 'x')],
      auth: auth({ type: 'bearer', token: 't' }),
    });
    expect(authOverrides(request)?.key).toBe('Authorization');
  });

  it('is null when nothing clashes', () => {
    expect(authOverrides(makeConfig({ auth: auth({ type: 'bearer', token: 't' }) }))).toBeNull();
  });
});
