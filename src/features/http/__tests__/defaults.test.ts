import { NO_AUTH } from '@/types/http';

import { EMPTY_REQUEST, normalizeRequest, parseStoredRequest } from '../defaults';

describe('normalizeRequest', () => {
  it('fills in auth for requests saved before the Auth tab existed', () => {
    const old = { method: 'POST' as const, url: 'https://x.dev' };
    expect(normalizeRequest(old)).toEqual({ ...EMPTY_REQUEST, ...old, auth: NO_AUTH });
  });

  it('fills in auth fields added later, keeping the saved ones', () => {
    const result = normalizeRequest({ auth: { type: 'bearer', token: 't' } as never });
    expect(result.auth).toEqual({ ...NO_AUTH, type: 'bearer', token: 't' });
  });

  it('parses stored JSON', () => {
    expect(parseStoredRequest('{"url":"a"}').auth).toEqual(NO_AUTH);
  });
});
