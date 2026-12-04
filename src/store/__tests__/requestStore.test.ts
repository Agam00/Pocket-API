import { makeConfig, row } from '@/features/http/__fixtures__/requests';

import { getRequestSnapshot, useRequestStore } from '../requestStore';

// Zustand stores are plain JavaScript, so we can test them without rendering anything:
// call actions with getState(), then read the new state.

const store = () => useRequestStore.getState();

beforeEach(() => {
  store().reset();
});

describe('requestStore', () => {
  it('starts as an empty GET request', () => {
    expect(getRequestSnapshot()).toEqual(makeConfig({ url: '' }));
  });

  it('typing a URL with a query fills the params', () => {
    store().setUrl('api.com/x?page=2&sort=asc');
    expect(store().params.map((r) => [r.key, r.value])).toEqual([
      ['page', '2'],
      ['sort', 'asc'],
    ]);
  });

  it('keeps duplicate keys like ?a=1&a=2 as separate rows', () => {
    store().setUrl('api.com/x?a=1&a=2');
    expect(store().params.map((r) => [r.key, r.value])).toEqual([
      ['a', '1'],
      ['a', '2'],
    ]);
  });

  it('editing params rewrites the URL', () => {
    store().setUrl('api.com/x');
    store().setParams([row('q', 'a&b'), row('off', '1', false)]);
    expect(store().url).toBe('api.com/x?q=a%26b');
  });

  it('loadRequest replaces the whole request (e.g. from History)', () => {
    const saved = makeConfig({
      method: 'POST',
      url: 'api.com/posts',
      bodyType: 'json',
      body: '{}',
    });
    store().loadRequest(saved);
    expect(getRequestSnapshot()).toEqual(saved);
  });

  it('getRequestSnapshot returns data only, without the action functions', () => {
    expect(Object.values(getRequestSnapshot()).some((v) => typeof v === 'function')).toBe(false);
  });
});
