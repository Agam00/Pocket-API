import { EMPTY_REQUEST } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';
import { NO_AUTH, createCheck, createKeyValue, type KeyValue } from '@/types/http';

// Ready-made requests: one tap fills in a complete, WORKING example (free public test APIs),
// including checks. A quick way to start, and a way to learn what each kind of request looks like.

export type RequestTemplate = {
  id: string;
  label: string;
  description: string;
  // A function, not an object: every use gets fresh row ids (rows must never share ids).
  build: () => RequestConfig;
};

const row = (key: string, value: string): KeyValue => ({ ...createKeyValue(), key, value });

export const REQUEST_TEMPLATES: RequestTemplate[] = [
  {
    id: 'get-json',
    label: 'GET JSON',
    description: 'Read one item and check the status',
    build: () => ({
      ...EMPTY_REQUEST,
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      checks: [createCheck({ target: 'status', operator: 'equals', expected: '200' })],
    }),
  },
  {
    id: 'query-params',
    label: 'Query params',
    description: 'Filter a list with ?key=value',
    build: () => ({
      ...EMPTY_REQUEST,
      url: 'https://jsonplaceholder.typicode.com/comments?postId=1',
      params: [row('postId', '1')],
      checks: [
        createCheck({
          target: 'json',
          property: 'length',
          operator: 'greater-than',
          expected: '0',
        }),
      ],
    }),
  },
  {
    id: 'post-json',
    label: 'POST JSON',
    description: 'Create an item with a JSON body',
    build: () => ({
      ...EMPTY_REQUEST,
      method: 'POST',
      url: 'https://jsonplaceholder.typicode.com/posts',
      bodyType: 'json',
      body: JSON.stringify({ title: 'Hello', body: 'Sent from Pocket API', userId: 1 }, null, 2),
      checks: [
        createCheck({ target: 'status', operator: 'equals', expected: '201' }),
        createCheck({ target: 'json', property: 'id', operator: 'exists', expected: '' }),
      ],
    }),
  },
  {
    id: 'bearer',
    label: 'Bearer token',
    description: 'Auth header from a {{token}} variable',
    build: () => ({
      ...EMPTY_REQUEST,
      url: 'https://httpbin.org/bearer',
      auth: { ...NO_AUTH, type: 'bearer', token: '{{token}}' },
      checks: [
        createCheck({
          target: 'json',
          property: 'authenticated',
          operator: 'equals',
          expected: 'true',
        }),
      ],
    }),
  },
  {
    id: 'form-login',
    label: 'Form login',
    description: 'POST username and password as a form',
    build: () => ({
      ...EMPTY_REQUEST,
      method: 'POST',
      url: 'https://httpbin.org/post',
      bodyType: 'form-urlencoded',
      formFields: [row('username', 'demo'), row('password', 'secret')],
      checks: [
        createCheck({
          target: 'json',
          property: 'form.username',
          operator: 'equals',
          expected: 'demo',
        }),
      ],
    }),
  },
  {
    id: 'graphql',
    label: 'GraphQL',
    description: 'A GraphQL query is just a POST with JSON',
    build: () => ({
      ...EMPTY_REQUEST,
      method: 'POST',
      url: 'https://countries.trevorblades.com/',
      bodyType: 'json',
      body: JSON.stringify({ query: '{ country(code: "IN") { name capital currency } }' }, null, 2),
      checks: [
        createCheck({ target: 'status', operator: 'equals', expected: '200' }),
        createCheck({
          target: 'json',
          property: 'data.country.name',
          operator: 'equals',
          expected: 'India',
        }),
      ],
    }),
  },
];
