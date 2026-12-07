import { makeConfig, row } from '@/features/http/__fixtures__/requests';
import { NO_AUTH } from '@/types/http';

import { generateCode, pythonLiteral, toAxios, toFetch, toPython } from '../generators';
import { prepareExport } from '../prepareExport';

const postJson = makeConfig({
  method: 'POST',
  url: 'https://api.dev/users',
  params: [row('notify', 'yes')],
  headers: [row('X-Trace', `it's "7"`)],
  bodyType: 'json',
  body: '{"name":"Ana","admin":false,"tags":["a"],"boss":null}',
  auth: { ...NO_AUTH, type: 'bearer', token: 't0k' },
});

// Runs generated JavaScript for real, with a fake fetch/axios, and returns what it called.
// The code uses top-level `await` (like in a module), so we wrap it in an async arrow INSIDE
// the string. (Writing `async` here in the test file wouldn't work: Jest's compiler turns
// async functions in test files into plain functions.)
function runCode(params: string[], code: string, args: unknown[]): Promise<void> {
  return new Function(
    ...params,
    `return (async () => {
${code}
})();`,
  )(...args);
}

async function runFetchCode(code: string) {
  const fetch = jest.fn(async () => ({
    status: 200,
    json: async () => ({}),
    text: async () => '',
  }));
  const console = { log: jest.fn() };
  await runCode(['fetch', 'console'], code, [fetch, console]);
  return fetch.mock.calls[0] as unknown[];
}

async function runAxiosCode(code: string) {
  const axios = jest.fn(async () => ({ status: 200, data: {} }));
  const console = { log: jest.fn() };
  // `import axios from 'axios'` isn't allowed inside a function: we pass axios in instead.
  const body = code.replace("import axios from 'axios';", '');
  await runCode(['axios', 'console'], body, [axios, console]);
  return (axios.mock.calls[0] as unknown[])[0];
}

describe('toFetch', () => {
  it('makes exactly the request Send would make', async () => {
    const [url, init] = await runFetchCode(toFetch(prepareExport(postJson)));
    expect(url).toBe('https://api.dev/users?notify=yes');
    expect(init).toEqual({
      method: 'POST',
      headers: {
        'X-Trace': `it's "7"`,
        Authorization: 'Bearer t0k',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Ana', admin: false, tags: ['a'], boss: null }),
    });
  });

  it('prints the JSON body as a readable object', () => {
    expect(toFetch(prepareExport(postJson))).toContain('body: JSON.stringify({\n    "name": "Ana"');
  });

  it('keeps a simple GET short', () => {
    expect(toFetch(prepareExport(makeConfig({ url: 'https://a.dev/x' })))).toBe(
      [
        'const response = await fetch("https://a.dev/x");',
        'const data = await response.text();',
        'console.log(response.status, data);',
      ].join('\n'),
    );
  });

  it('sends a non-JSON body as text', async () => {
    const config = makeConfig({ method: 'PUT', bodyType: 'raw', body: 'line1\nline "2"' });
    const [, init] = await runFetchCode(toFetch(prepareExport(config)));
    expect((init as { body: string }).body).toBe('line1\nline "2"');
  });
});

describe('toAxios', () => {
  it('makes exactly the request Send would make', async () => {
    const options = await runAxiosCode(toAxios(prepareExport(postJson)));
    expect(options).toEqual({
      method: 'post',
      url: 'https://api.dev/users?notify=yes',
      headers: {
        'X-Trace': `it's "7"`,
        Authorization: 'Bearer t0k',
        'Content-Type': 'application/json',
      },
      data: { name: 'Ana', admin: false, tags: ['a'], boss: null },
    });
  });
});

describe('pythonLiteral', () => {
  it('converts JSON values to Python values', () => {
    expect(pythonLiteral(null)).toBe('None');
    expect(pythonLiteral(true)).toBe('True');
    expect(pythonLiteral(false)).toBe('False');
    expect(pythonLiteral(1.5)).toBe('1.5');
    expect(pythonLiteral('say "hi"')).toBe('"say \\"hi\\""');
    expect(pythonLiteral([])).toBe('[]');
    expect(pythonLiteral({})).toBe('{}');
  });

  it('nests with 4-space indentation', () => {
    expect(pythonLiteral({ a: [1, { b: null }] })).toBe(
      [
        '{',
        '    "a": [',
        '        1,',
        '        {',
        '            "b": None,',
        '        },',
        '    ],',
        '}',
      ].join('\n'),
    );
  });
});

describe('toPython', () => {
  it('uses requests.<method> with json= for JSON bodies', () => {
    const code = toPython(prepareExport(postJson));
    expect(code).toContain('import requests');
    expect(code).toContain('response = requests.post(\n    "https://api.dev/users?notify=yes",');
    expect(code).toContain('"Authorization": "Bearer t0k",');
    expect(code).toContain('json={\n        "name": "Ana",\n        "admin": False,');
    expect(code).toContain('"boss": None,');
  });

  it('uses data= for other bodies', () => {
    const config = makeConfig({ method: 'POST', bodyType: 'raw', body: '<a/>' });
    expect(toPython(prepareExport(config))).toContain('data="<a/>",');
  });
});

describe('generateCode', () => {
  it('produces every language from the same request', () => {
    const config = makeConfig({ url: '{{baseUrl}}/x' });
    expect(generateCode('curl', config)).toContain('{{baseUrl}}/x');
    expect(generateCode('python', config, { variables: { baseUrl: 'https://dev.a' } })).toContain(
      '"https://dev.a/x"',
    );
  });
});
