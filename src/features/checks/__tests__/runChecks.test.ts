import type { HttpResponse } from '@/features/http/types';
import { createCheck, type Check } from '@/types/http';

import {
  asText,
  describeCheck,
  getJsonPath,
  parsePath,
  resolveChecks,
  runChecks,
  summarize,
} from '../runChecks';

function response(overrides: Partial<HttpResponse> = {}): HttpResponse {
  return {
    status: 200,
    statusText: 'OK',
    ok: true,
    url: 'https://a.dev',
    headers: { 'content-type': 'application/json; charset=utf-8', 'x-count': '3' },
    contentType: 'application/json',
    bodyText: JSON.stringify({
      id: 7,
      active: true,
      name: 'Ana',
      tags: ['a', 'b'],
      data: { items: [{ id: 1, price: 9.5 }], empty: null },
    }),
    isBinary: false,
    durationMs: 120.4,
    sizeBytes: 100,
    ...overrides,
  };
}

const check = (changes: Partial<Check>) => createCheck(changes);
const passed = (c: Partial<Check>, res = response()) => runChecks([check(c)], res)[0].passed;

describe('parsePath', () => {
  it.each([
    ['id', ['id']],
    ['data.items[0].id', ['data', 'items', '0', 'id']],
    ['$.data.items.0', ['data', 'items', '0']],
    ['$', []],
  ])('%s', (path, expected) => {
    expect(parsePath(path)).toEqual(expected);
  });
});

describe('getJsonPath', () => {
  const data = { a: { b: [10, { c: null }] } };

  it('finds nested values, including null', () => {
    expect(getJsonPath(data, 'a.b[0]')).toEqual({ found: true, value: 10 });
    expect(getJsonPath(data, 'a.b[1].c')).toEqual({ found: true, value: null });
  });

  it('reports missing paths', () => {
    expect(getJsonPath(data, 'a.x').found).toBe(false);
    expect(getJsonPath(data, 'a.b[5]').found).toBe(false);
    expect(getJsonPath(data, 'a.b[0].deeper').found).toBe(false);
  });

  it('ignores inherited built-ins like toString', () => {
    expect(getJsonPath(data, 'toString').found).toBe(false);
    expect(getJsonPath(data, 'a.constructor').found).toBe(false);
  });

  it('supports an array\'s length ("items.length > 0" = list not empty)', () => {
    expect(getJsonPath(data, 'a.b.length')).toEqual({ found: true, value: 2 });
  });
});

describe('asText', () => {
  it('formats values for comparing', () => {
    expect(asText(1)).toBe('1');
    expect(asText(true)).toBe('true');
    expect(asText(null)).toBe('null');
    expect(asText('x')).toBe('x');
    expect(asText({ a: 1 })).toBe('{"a":1}');
  });
});

describe('runChecks: status and time', () => {
  it('compares the status', () => {
    expect(passed({ target: 'status', operator: 'equals', expected: '200' })).toBe(true);
    expect(passed({ target: 'status', operator: 'equals', expected: '201' })).toBe(false);
    expect(passed({ target: 'status', operator: 'less-than', expected: '300' })).toBe(true);
    expect(passed({ target: 'status', operator: 'not-equals', expected: '500' })).toBe(true);
  });

  it('explains a failure with the real value', () => {
    const [result] = runChecks(
      [check({ target: 'status', operator: 'equals', expected: '200' })],
      response({ status: 404 }),
    );
    expect(result).toMatchObject({ passed: false, label: 'Status equals 200', actual: 'got 404' });
  });

  it('checks the response time in whole ms', () => {
    expect(passed({ target: 'time', operator: 'less-than', expected: '1000' })).toBe(true);
    expect(passed({ target: 'time', operator: 'less-than', expected: '100' })).toBe(false);
  });

  it('fails (never guesses) when the expected number is not a number', () => {
    expect(passed({ target: 'time', operator: 'less-than', expected: 'fast' })).toBe(false);
  });
});

describe('runChecks: headers and body', () => {
  it('finds headers in any case', () => {
    expect(passed({ target: 'header', property: 'Content-Type', operator: 'exists' })).toBe(true);
    expect(
      passed({
        target: 'header',
        property: 'content-type',
        operator: 'contains',
        expected: 'json',
      }),
    ).toBe(true);
    expect(
      passed({ target: 'header', property: 'X-Count', operator: 'equals', expected: '3' }),
    ).toBe(true);
  });

  it('fails for a missing header', () => {
    const [result] = runChecks(
      [check({ target: 'header', property: 'x-missing', operator: 'exists' })],
      response(),
    );
    expect(result).toMatchObject({ passed: false, actual: 'header not found' });
  });

  it('searches the raw body text', () => {
    expect(passed({ target: 'body', operator: 'contains', expected: '"name":"Ana"' })).toBe(true);
    expect(passed({ target: 'body', operator: 'contains', expected: 'Bob' })).toBe(false);
  });
});

describe('runChecks: JSON', () => {
  it('checks that a path exists (null counts as existing)', () => {
    expect(passed({ target: 'json', property: 'id', operator: 'exists' })).toBe(true);
    expect(passed({ target: 'json', property: 'data.empty', operator: 'exists' })).toBe(true);
    expect(passed({ target: 'json', property: 'nope', operator: 'exists' })).toBe(false);
  });

  it('compares numbers, booleans and strings as text', () => {
    expect(passed({ target: 'json', property: 'id', operator: 'equals', expected: '7' })).toBe(
      true,
    );
    expect(
      passed({ target: 'json', property: 'active', operator: 'equals', expected: 'true' }),
    ).toBe(true);
    expect(passed({ target: 'json', property: 'name', operator: 'equals', expected: 'Ana' })).toBe(
      true,
    );
  });

  it('compares numbers in nested arrays', () => {
    expect(
      passed({
        target: 'json',
        property: 'data.items[0].price',
        operator: 'greater-than',
        expected: '9',
      }),
    ).toBe(true);
  });

  it('"contains" on an array means it has that item', () => {
    expect(passed({ target: 'json', property: 'tags', operator: 'contains', expected: 'b' })).toBe(
      true,
    );
    expect(passed({ target: 'json', property: 'tags', operator: 'contains', expected: 'c' })).toBe(
      false,
    );
  });

  it('fails clearly when the body is not JSON', () => {
    const [result] = runChecks(
      [check({ target: 'json', property: 'id', operator: 'exists' })],
      response({ bodyText: '<html>' }),
    );
    expect(result).toMatchObject({ passed: false, actual: 'body is not JSON' });
  });
});

describe('runChecks: general', () => {
  it('skips disabled checks', () => {
    expect(runChecks([check({ enabled: false })], response())).toEqual([]);
  });

  it('summarizes results', () => {
    const results = runChecks([check({ expected: '200' }), check({ expected: '404' })], response());
    expect(summarize(results)).toEqual({ passed: 1, total: 2 });
  });
});

describe('describeCheck', () => {
  it('reads like a sentence', () => {
    expect(describeCheck(check({ target: 'time', operator: 'less-than', expected: '500' }))).toBe(
      'Time < 500 ms',
    );
    expect(describeCheck(check({ target: 'json', property: 'user.id', operator: 'exists' }))).toBe(
      'JSON user.id exists',
    );
  });
});

describe('resolveChecks', () => {
  it('fills {{variables}} in the path and the expected value', () => {
    const [resolved] = resolveChecks(
      [check({ target: 'json', property: '{{field}}', expected: '{{userId}}' })],
      { field: 'id', userId: '7' },
    );
    expect(resolved).toMatchObject({ property: 'id', expected: '7' });
  });
});
