import { makeConfig, row } from '@/features/http/__fixtures__/requests';
import { NO_AUTH } from '@/types/http';

import { parseCurl } from '../parseCurl';
import { shellQuote, toCurl } from '../toCurl';
import { tokenize } from '../tokenize';

describe('shellQuote', () => {
  it('leaves safe words alone', () => {
    expect(shellQuote('https://a.dev/x?y=1')).toBe(`'https://a.dev/x?y=1'`);
    expect(shellQuote('https://a.dev/x')).toBe('https://a.dev/x');
  });

  it("escapes ' so the shell reads the original text back", () => {
    const text = `it's "quoted" $HOME`;
    expect(tokenize(shellQuote(text))).toEqual([text]);
  });
});

describe('toCurl', () => {
  it('exports a simple GET as one line', () => {
    expect(toCurl(makeConfig({ url: 'https://a.dev/items' }))).toBe('curl https://a.dev/items');
  });

  it('exports method, params, headers, auth and body', () => {
    const curl = toCurl(
      makeConfig({
        method: 'POST',
        url: 'https://a.dev/items',
        params: [row('page', '2')],
        headers: [row('X-Trace', '7')],
        bodyType: 'json',
        body: '{"a":1}',
        auth: { ...NO_AUTH, type: 'bearer', token: 't' },
      }),
    );
    expect(curl).toBe(
      [
        'curl',
        '-X POST',
        `'https://a.dev/items?page=2'`,
        `-H 'X-Trace: 7'`,
        `-H 'Authorization: Bearer t'`,
        `-H 'Content-Type: application/json'`,
        `--data-raw '{"a":1}'`,
      ].join(' \\\n  '),
    );
  });

  it('keeps {{variables}} unless values are given', () => {
    const config = makeConfig({ url: '{{baseUrl}}/x' });
    expect(toCurl(config)).toContain('{{baseUrl}}/x');
    expect(toCurl(config, { variables: { baseUrl: 'https://dev.a' } })).toBe(
      'curl https://dev.a/x',
    );
  });

  it('still exports when the JSON body is invalid', () => {
    const curl = toCurl(makeConfig({ method: 'POST', bodyType: 'json', body: '{oops' }));
    expect(curl).toContain(`--data-raw '{oops'`);
    expect(curl).toContain(`-H 'Content-Type: application/json'`);
  });

  it('round-trips: export then import gives the same request', () => {
    const original = makeConfig({
      method: 'PATCH',
      url: 'https://a.dev/users/1',
      headers: [row('X-Note', `it's here`)],
      bodyType: 'json',
      body: '{\n  "name": "Ana"\n}',
    });
    const { request } = parseCurl(toCurl(original));
    expect(request.method).toBe('PATCH');
    expect(request.url).toBe('https://a.dev/users/1');
    expect(request.body).toBe(original.body);
    expect(request.headers.map((h) => [h.key, h.value])).toEqual([
      ['X-Note', `it's here`],
      ['Content-Type', 'application/json'],
    ]);
  });
});
