import {
  applyUrlKey,
  formatJson,
  insertAtSelection,
  looksLikeUrl,
  normalizeSmartQuotes,
  suggestUrls,
} from '../textHelpers';

describe('insertAtSelection', () => {
  it('inserts at the cursor and moves the cursor after the text', () => {
    expect(insertAtSelection('api.com/x', { start: 7, end: 7 }, '/v1')).toEqual({
      text: 'api.com/v1/x',
      cursor: 10,
    });
  });

  it('replaces selected text', () => {
    expect(insertAtSelection('a=1&b=2', { start: 2, end: 3 }, '9')).toEqual({
      text: 'a=9&b=2',
      cursor: 3,
    });
  });

  it('copes with a cursor past the end (stale selection)', () => {
    expect(insertAtSelection('ab', { start: 10, end: 10 }, '?')).toEqual({
      text: 'ab?',
      cursor: 3,
    });
  });
});

describe('applyUrlKey', () => {
  it('puts https:// at the start, once', () => {
    expect(applyUrlKey('api.com', { start: 3, end: 3 }, 'https://').text).toBe('https://api.com');
    expect(applyUrlKey('http://api.com', { start: 0, end: 0 }, 'https://').text).toBe(
      'https://api.com',
    );
  });

  it('inserts other keys at the cursor', () => {
    expect(applyUrlKey('api.com/x', { start: 9, end: 9 }, '?').text).toBe('api.com/x?');
  });
});

describe('looksLikeUrl', () => {
  it.each([
    ['https://api.example.com/users', true],
    ['api.example.com/users', true],
    ['localhost:3000/health', true],
    ['  https://a.io  ', true],
    ['hello world', false],
    ['just-a-word', false],
    ['', false],
  ])('%s → %s', (text, expected) => {
    expect(looksLikeUrl(text)).toBe(expected);
  });
});

describe('normalizeSmartQuotes', () => {
  it('turns curly quotes into straight ones', () => {
    expect(normalizeSmartQuotes('{“name”: ‘x’}')).toBe(`{"name": 'x'}`);
  });

  it('leaves normal text alone', () => {
    expect(normalizeSmartQuotes('{"a": 1}')).toBe('{"a": 1}');
  });
});

describe('formatJson', () => {
  it('indents valid JSON (even with curly quotes)', () => {
    expect(formatJson('{“a”:1,“b”:[1,2]}')).toEqual({
      ok: true,
      text: '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}',
    });
  });

  it('explains invalid JSON', () => {
    const result = formatJson('{bad');
    expect(result.ok).toBe(false);
  });

  it('keeps an empty body empty', () => {
    expect(formatJson('   ')).toEqual({ ok: true, text: '' });
  });
});

describe('suggestUrls', () => {
  const recent = [
    'https://jsonplaceholder.typicode.com/posts/1',
    'https://api.github.com/users/octocat',
    'http://localhost:3000/health',
    'https://httpbin.org/json',
  ];

  it('matches the start of the URL, ignoring http(s)://', () => {
    expect(suggestUrls('jso', recent)).toEqual([
      'https://jsonplaceholder.typicode.com/posts/1', // starts with "jso"
      'https://httpbin.org/json', // contains "jso"
    ]);
  });

  it('puts "starts with" matches before "contains" matches', () => {
    expect(suggestUrls('h', recent)).toEqual([
      'https://httpbin.org/json',
      'https://jsonplaceholder.typicode.com/posts/1',
      'https://api.github.com/users/octocat',
      'http://localhost:3000/health',
    ]);
  });

  it('is case-insensitive', () => {
    expect(suggestUrls('API.GIT', recent)).toEqual(['https://api.github.com/users/octocat']);
  });

  it("doesn't suggest what you already typed, or anything for empty input", () => {
    expect(suggestUrls('https://httpbin.org/json', recent)).toEqual([]);
    expect(suggestUrls('  ', recent)).toEqual([]);
  });

  it('returns at most `max` suggestions', () => {
    expect(suggestUrls('h', recent, 2)).toHaveLength(2);
  });
});
