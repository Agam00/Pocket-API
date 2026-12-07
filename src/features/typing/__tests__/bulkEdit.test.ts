import { row } from '@/features/http/__fixtures__/requests';

import { rowsToText, textToRows } from '../bulkEdit';

const pairs = (rows: { key: string; value: string; enabled: boolean }[]) =>
  rows.map((r) => [r.key, r.value, r.enabled]);

describe('rowsToText', () => {
  it('writes one "key: value" line per row, disabled rows with "# "', () => {
    expect(rowsToText([row('Accept', 'application/json'), row('X-Debug', '1', false)])).toBe(
      'Accept: application/json\n# X-Debug: 1',
    );
  });

  it('skips completely empty rows', () => {
    expect(rowsToText([row('', ''), row('A', 'b')])).toBe('A: b');
  });
});

describe('textToRows', () => {
  it('parses lines, trimming spaces', () => {
    expect(pairs(textToRows('  Accept :  application/json \nX-Count: 3'))).toEqual([
      ['Accept', 'application/json', true],
      ['X-Count', '3', true],
    ]);
  });

  it('splits at the FIRST colon, so values can contain colons', () => {
    expect(pairs(textToRows('Authorization: Bearer a:b\nReferer: https://x.dev/p'))).toEqual([
      ['Authorization', 'Bearer a:b', true],
      ['Referer', 'https://x.dev/p', true],
    ]);
  });

  it('accepts key=value lines (query params style)', () => {
    expect(pairs(textToRows('page=2\nq=a=b'))).toEqual([
      ['page', '2', true],
      ['q', 'a=b', true],
    ]);
  });

  it('reads "#" and "//" lines as disabled rows', () => {
    expect(pairs(textToRows('# X-Debug: 1\n// Old: yes'))).toEqual([
      ['X-Debug', '1', false],
      ['Old', 'yes', false],
    ]);
  });

  it('ignores blank lines and handles Windows line endings', () => {
    expect(pairs(textToRows('A: 1\r\n\r\n   \nB: 2'))).toEqual([
      ['A', '1', true],
      ['B', '2', true],
    ]);
  });

  it('a line without a separator becomes a key with an empty value', () => {
    expect(pairs(textToRows('X-Flag'))).toEqual([['X-Flag', '', true]]);
  });

  it('reuses row ids by position, and makes new ones for extra lines', () => {
    const previous = [row('A', '1'), row('B', '2')];
    const rows = textToRows('A: 9\nB: 8\nC: 7', previous);
    expect(rows[0].id).toBe(previous[0].id);
    expect(rows[1].id).toBe(previous[1].id);
    expect(rows[2].id).not.toBe(previous[0].id);
    expect(new Set(rows.map((r) => r.id)).size).toBe(3);
  });

  it('round-trips: rows → text → rows gives the same rows', () => {
    const original = [row('Accept', 'application/json'), row('X-Off', 'a:b', false)];
    expect(textToRows(rowsToText(original), original)).toEqual(original);
  });
});
