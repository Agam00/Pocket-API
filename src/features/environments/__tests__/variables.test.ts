import { makeConfig, row } from '@/features/http/__fixtures__/requests';
import { NO_AUTH } from '@/types/http';

import {
  findVariables,
  maskSecrets,
  resolveRequest,
  resolveText,
  variablesFromRows,
} from '../variables';

const vars = { baseUrl: 'https://api.dev.com', token: 'abc123', id: '7' };

describe('variablesFromRows', () => {
  it('uses enabled rows with a key', () => {
    expect(variablesFromRows([row('baseUrl', 'x'), row('off', 'y', false), row('', 'z')])).toEqual({
      baseUrl: 'x',
    });
  });
});

describe('findVariables', () => {
  it('lists each name once, in order, allowing spaces inside the braces', () => {
    expect(findVariables('{{baseUrl}}/users/{{ id }}?t={{id}}')).toEqual(['baseUrl', 'id']);
  });

  it('ignores text without placeholders', () => {
    expect(findVariables('https://api.com/{x}')).toEqual([]);
  });
});

describe('resolveText', () => {
  it('replaces known variables', () => {
    expect(resolveText('{{baseUrl}}/users/{{ id }}', vars)).toEqual({
      text: 'https://api.dev.com/users/7',
      missing: [],
    });
  });

  it('keeps unknown placeholders and reports them', () => {
    expect(resolveText('{{baseUrl}}/{{version}}/x', vars)).toEqual({
      text: 'https://api.dev.com/{{version}}/x',
      missing: ['version'],
    });
  });

  it('allows an empty value', () => {
    expect(resolveText('a{{empty}}b', { empty: '' })).toEqual({ text: 'ab', missing: [] });
  });

  it("doesn't treat built-in object names as variables", () => {
    expect(resolveText('{{toString}}', {}).missing).toEqual(['toString']);
  });
});

describe('resolveRequest', () => {
  it('resolves URL, params, headers and a JSON body', () => {
    const request = makeConfig({
      method: 'POST',
      url: '{{baseUrl}}/posts',
      params: [row('user', '{{id}}')],
      headers: [row('Authorization', 'Bearer {{token}}')],
      bodyType: 'json',
      body: '{"owner": "{{id}}"}',
    });

    const { request: resolved, missing } = resolveRequest(request, vars);

    expect(missing).toEqual([]);
    expect(resolved.url).toBe('https://api.dev.com/posts');
    expect(resolved.params[0].value).toBe('7');
    expect(resolved.headers[0].value).toBe('Bearer abc123');
    expect(resolved.body).toBe('{"owner": "7"}');
  });

  it('leaves the original request untouched (History keeps the placeholders)', () => {
    const request = makeConfig({ url: '{{baseUrl}}/posts' });
    resolveRequest(request, vars);
    expect(request.url).toBe('{{baseUrl}}/posts');
  });

  it('skips disabled rows, so their variables are not required', () => {
    const request = makeConfig({ headers: [row('X-Debug', '{{debug}}', false)] });
    expect(resolveRequest(request, vars).missing).toEqual([]);
  });

  it('collects every missing variable once', () => {
    const request = makeConfig({
      url: '{{host}}/a',
      headers: [row('Authorization', '{{token2}}'), row('X-Host', '{{host}}')],
    });
    expect(resolveRequest(request, vars).missing).toEqual(['host', 'token2']);
  });
});

describe('resolveRequest: auth', () => {
  it('resolves only the fields of the selected auth type', () => {
    const request = makeConfig({
      auth: { ...NO_AUTH, type: 'bearer', token: '{{token}}', password: '{{unused}}' },
    });
    const { request: resolved, missing } = resolveRequest(request, { token: 'abc' });
    expect(resolved.auth.token).toBe('abc');
    expect(missing).toEqual([]); // {{unused}} belongs to Basic, which isn't selected
  });

  it('reports a missing variable in auth', () => {
    const request = makeConfig({ auth: { ...NO_AUTH, type: 'basic', password: '{{pw}}' } });
    expect(resolveRequest(request, {}).missing).toEqual(['pw']);
  });
});

describe('maskSecrets', () => {
  it('hides secret values only', () => {
    expect(maskSecrets({ a: '1', token: 'abc' }, ['token'])).toEqual({ a: '1', token: '•••' });
  });
});
