import { makeConfig } from '@/features/http/__fixtures__/requests';

import {
  MAX_NAME_LENGTH,
  defaultRequestName,
  rowToCollection,
  rowToSavedRequest,
  validateName,
} from '../collectionsRepo';

describe('validateName', () => {
  it('accepts a normal name', () => {
    expect(validateName('  My API  ')).toBeNull();
  });

  it('rejects an empty or blank name', () => {
    expect(validateName('   ')).toBe('Name is required.');
  });

  it('rejects a name that is too long', () => {
    expect(validateName('x'.repeat(MAX_NAME_LENGTH + 1))).toBe(
      `Keep it under ${MAX_NAME_LENGTH} characters.`,
    );
  });
});

describe('defaultRequestName', () => {
  it.each([
    ['https://api.example.com/posts/1?x=1#top', 'GET /posts/1'],
    ['api.example.com/users', 'GET /users'],
    ['api.example.com', 'GET api.example.com'],
    ['https://api.example.com/', 'GET api.example.com/'],
    ['', 'GET New request'],
  ])('%s → %s', (url, expected) => {
    expect(defaultRequestName(makeConfig({ url }))).toBe(expected);
  });

  it('uses the method', () => {
    expect(defaultRequestName(makeConfig({ method: 'DELETE', url: 'api.com/items/7' }))).toBe(
      'DELETE /items/7',
    );
  });
});

describe('row mapping', () => {
  it('maps a collection row', () => {
    expect(rowToCollection({ id: 1, name: 'Work', created_at: 5, request_count: 3 })).toEqual({
      id: 1,
      name: 'Work',
      createdAt: 5,
      requestCount: 3,
    });
  });

  it('maps a saved request row and parses the request', () => {
    const request = makeConfig({ method: 'POST' });
    expect(
      rowToSavedRequest({
        id: 9,
        collection_id: 1,
        name: 'Create post',
        request_json: JSON.stringify(request),
        created_at: 7,
      }),
    ).toEqual({ id: 9, collectionId: 1, name: 'Create post', request, createdAt: 7 });
  });
});
