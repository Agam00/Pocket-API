import { CurlParseError, isCurlCommand, parseCurl } from '../parseCurl';

const pairs = (rows: { key: string; value: string }[]) => rows.map((r) => [r.key, r.value]);

describe('isCurlCommand', () => {
  it('detects curl commands only', () => {
    expect(isCurlCommand('curl https://x.dev')).toBe(true);
    expect(isCurlCommand('  CURL.exe -s x')).toBe(true);
    expect(isCurlCommand('https://curl.se')).toBe(false);
    expect(isCurlCommand('curly')).toBe(false);
  });
});

describe('parseCurl', () => {
  it('reads a simple GET with query params', () => {
    const { request, warnings } = parseCurl('curl https://api.dev/users?page=2&sort=name');
    expect(request.method).toBe('GET');
    expect(request.url).toBe('https://api.dev/users?page=2&sort=name');
    expect(pairs(request.params)).toEqual([
      ['page', '2'],
      ['sort', 'name'],
    ]);
    expect(warnings).toEqual([]);
  });

  it('reads method, headers and a JSON body (pretty-printed)', () => {
    const { request } = parseCurl(
      `curl -X PUT 'https://api.dev/users/1' -H 'Content-Type: application/json' -H 'X-Trace: 7' -d '{"name":"Ana"}'`,
    );
    expect(request.method).toBe('PUT');
    expect(pairs(request.headers)).toEqual([
      ['Content-Type', 'application/json'],
      ['X-Trace', '7'],
    ]);
    expect(request.bodyType).toBe('json');
    expect(request.body).toBe('{\n  "name": "Ana"\n}');
  });

  it('uses POST when there is data and no -X', () => {
    expect(parseCurl(`curl https://a.dev -d 'x=1'`).request.method).toBe('POST');
  });

  it('treats -d without Content-Type as a form, like curl', () => {
    const { request } = parseCurl(`curl https://a.dev -d 'name=Ana' -d 'city=New%20York'`);
    expect(request.bodyType).toBe('form-urlencoded');
    expect(pairs(request.formFields)).toEqual([
      ['name', 'Ana'],
      ['city', 'New York'],
    ]);
  });

  it('detects a JSON body even without a Content-Type header', () => {
    expect(parseCurl(`curl https://a.dev -d '{"a":1}'`).request.bodyType).toBe('json');
  });

  it('uses raw for other content types', () => {
    const { request } = parseCurl(`curl https://a.dev -H 'Content-Type: text/xml' -d '<a/>'`);
    expect(request.bodyType).toBe('raw');
    expect(request.body).toBe('<a/>');
  });

  it('--json sets the body, POST and the JSON headers', () => {
    const { request } = parseCurl(`curl --json '{"a":1}' https://a.dev`);
    expect(request.method).toBe('POST');
    expect(request.bodyType).toBe('json');
    expect(pairs(request.headers)).toEqual([
      ['Content-Type', 'application/json'],
      ['Accept', 'application/json'],
    ]);
  });

  it('-G moves the data into the URL', () => {
    const { request } = parseCurl(`curl -G https://a.dev/search -d q=cats -d limit=5`);
    expect(request.method).toBe('GET');
    expect(request.url).toBe('https://a.dev/search?q=cats&limit=5');
    expect(request.bodyType).toBe('none');
  });

  it('--data-urlencode encodes the value', () => {
    const { request } = parseCurl(`curl -G https://a.dev --data-urlencode 'q=a b&c'`);
    expect(request.url).toBe('https://a.dev?q=a%20b%26c');
  });

  it('-u becomes Basic auth', () => {
    expect(parseCurl('curl -u ana:s3cr:et https://a.dev').request.auth).toMatchObject({
      type: 'basic',
      username: 'ana',
      password: 's3cr:et',
    });
  });

  it('an Authorization: Bearer header becomes Bearer auth', () => {
    const { request } = parseCurl(`curl https://a.dev -H 'authorization: Bearer abc.def'`);
    expect(request.auth).toMatchObject({ type: 'bearer', token: 'abc.def' });
    expect(request.headers).toEqual([]);
  });

  it('reads -A, -e and -b as headers', () => {
    const { request } = parseCurl(
      `curl https://a.dev -A 'Bot/1' -e https://ref.dev -b 'id=1; t=2'`,
    );
    expect(pairs(request.headers)).toEqual([
      ['User-Agent', 'Bot/1'],
      ['Referer', 'https://ref.dev'],
      ['Cookie', 'id=1; t=2'],
    ]);
  });

  it('understands -XPOST, --request=PATCH and combined flags like -sSL', () => {
    expect(parseCurl('curl -XPOST https://a.dev').request.method).toBe('POST');
    expect(parseCurl('curl --request=PATCH https://a.dev').request.method).toBe('PATCH');
    expect(parseCurl('curl -sSLk https://a.dev').request.url).toBe('https://a.dev');
  });

  it('-I means HEAD', () => {
    expect(parseCurl('curl -I https://a.dev').request.method).toBe('HEAD');
  });

  it('skips the value of flags it ignores, so it is not taken as the URL', () => {
    expect(parseCurl('curl -o out.json -m 10 https://a.dev').request.url).toBe('https://a.dev');
  });

  it('warns about things it cannot import', () => {
    const { warnings } = parseCurl(`curl https://a.dev -F 'file=@a.png' -d @body.json`);
    expect(warnings).toHaveLength(2);
  });

  it('fixes smart quotes from a phone keyboard', () => {
    expect(parseCurl('curl ‘https://a.dev/x y’').request.url).toBe('https://a.dev/x y');
  });

  it('reads a real Chrome "Copy as cURL (bash)" command', () => {
    const chrome = `curl 'https://api.github.com/graphql' \\
  -H 'accept: application/json' \\
  -H 'content-type: application/json' \\
  --data-raw $'{"query":"{ viewer { login } }","note":"it\\'s"}' \\
  --compressed`;
    const { request } = parseCurl(chrome);
    expect(request.method).toBe('POST');
    expect(request.bodyType).toBe('json');
    expect(JSON.parse(request.body)).toEqual({ query: '{ viewer { login } }', note: "it's" });
  });

  it('explains what is wrong', () => {
    expect(() => parseCurl('wget https://a.dev')).toThrow(CurlParseError);
    expect(() => parseCurl('curl -s')).toThrow('No URL');
    expect(() => parseCurl('curl -H')).toThrow('-H needs a value');
    expect(() => parseCurl('curl -X FETCH https://a.dev')).toThrow('FETCH');
  });
});
