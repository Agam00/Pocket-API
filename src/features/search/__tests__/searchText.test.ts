import { escapeRegExp, searchText } from '../searchText';

const body = [
  '{',
  '  "name": "Leanne",',
  '  "email": "leanne@x.dev",',
  '  "city": "Gwenborough"',
  '}',
].join('\n');

// Line as a compact string: [match] around the highlighted parts.
const show = (segments: { text: string; match: boolean }[]) =>
  segments.map((s) => (s.match ? `[${s.text}]` : s.text)).join('');

describe('searchText', () => {
  it('returns null for an empty query (show the full body)', () => {
    expect(searchText(body, '  ')).toBeNull();
  });

  it('finds the matching lines with their line numbers', () => {
    const result = searchText(body, 'gwen')!;
    expect(result).toMatchObject({ matchCount: 1, lineCount: 1, truncated: false });
    expect(result.lines[0].lineNumber).toBe(4);
    expect(show(result.lines[0].segments)).toBe('  "city": "[Gwen]borough"');
  });

  it('is case-insensitive and finds several matches per line', () => {
    const result = searchText(body, 'LEANNE')!;
    expect(result).toMatchObject({ matchCount: 2, lineCount: 2 });
    expect(show(result.lines[1].segments)).toBe('  "email": "[leanne]@x.dev",');
  });

  it('treats the query as plain text, not a pattern', () => {
    expect(searchText('a.b and axb', 'a.b')!.matchCount).toBe(1);
    expect(searchText('call fn( x', 'fn(')!.matchCount).toBe(1);
    expect(searchText('price $5', '$5')!.matchCount).toBe(1);
  });

  it('returns no lines when nothing matches', () => {
    expect(searchText(body, 'nope')).toEqual({
      lines: [],
      matchCount: 0,
      lineCount: 0,
      truncated: false,
    });
  });

  it('limits the returned lines but still counts everything', () => {
    const big = Array.from({ length: 500 }, (_, i) => `item ${i}`).join('\n');
    const result = searchText(big, 'item', 200)!;
    expect(result).toMatchObject({ matchCount: 500, lineCount: 500, truncated: true });
    expect(result.lines).toHaveLength(200);
  });

  it('keeps highlights in the right place with special letters', () => {
    // "İ".toLowerCase() is 2 characters long: comparing lower-cased copies would shift positions.
    expect(show(searchText('İstanbul city', 'city')!.lines[0].segments)).toBe('İstanbul [city]');
  });
});

describe('escapeRegExp', () => {
  it('escapes every special character', () => {
    expect(new RegExp(escapeRegExp('.*+?^${}()|[]\\')).test('.*+?^${}()|[]\\')).toBe(true);
  });
});
