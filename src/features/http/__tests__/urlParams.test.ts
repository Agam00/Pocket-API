import { paramsFromUrl, parseQuery, splitUrl, urlWithParams } from '../urlParams';
import { row } from '../__fixtures__/requests';

describe('splitUrl', () => {
  it('splits base, query and hash', () => {
    expect(splitUrl('api.com/x?a=1&b=2#top')).toEqual({
      base: 'api.com/x',
      query: 'a=1&b=2',
      hash: '#top',
    });
  });

  it('works without a query or hash', () => {
    expect(splitUrl('api.com/x')).toEqual({ base: 'api.com/x', query: '', hash: '' });
  });
});

describe('parseQuery', () => {
  it('decodes keys and values, and treats a bare key as an empty value', () => {
    expect(parseQuery('q=a%26b&name=Pocket+API&flag')).toEqual([
      { key: 'q', value: 'a&b' },
      { key: 'name', value: 'Pocket API' },
      { key: 'flag', value: '' },
    ]);
  });

  it('ignores empty pieces from a trailing &', () => {
    expect(parseQuery('a=1&')).toEqual([{ key: 'a', value: '1' }]);
  });

  it('keeps half-typed encoding like a lone % instead of crashing', () => {
    expect(parseQuery('a=%')).toEqual([{ key: 'a', value: '%' }]);
  });
});

describe('paramsFromUrl (URL bar → rows)', () => {
  it('creates rows from the query', () => {
    const rows = paramsFromUrl('api.com/x?page=2&q=hi', []);
    expect(rows.map(({ key, value, enabled }) => ({ key, value, enabled }))).toEqual([
      { key: 'page', value: '2', enabled: true },
      { key: 'q', value: 'hi', enabled: true },
    ]);
  });

  it('reuses existing row ids so React keeps the same inputs', () => {
    const before = [row('page', '2')];
    const after = paramsFromUrl('api.com/x?page=23', before);
    expect(after[0].id).toBe(before[0].id);
    expect(after[0].value).toBe('23');
  });

  it('keeps unticked rows, which are not in the URL', () => {
    const disabled = row('debug', 'true', false);
    const rows = paramsFromUrl('api.com/x?page=2', [row('page', '1'), disabled]);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toEqual(disabled);
  });
});

describe('urlWithParams (rows → URL bar)', () => {
  it('replaces the query with the enabled rows and keeps the hash', () => {
    const rows = [row('page', '2'), row('debug', 'true', false)];
    expect(urlWithParams('api.com/x?old=1#top', rows)).toBe('api.com/x?page=2#top');
  });

  it('removes the ? when no rows are enabled', () => {
    expect(urlWithParams('api.com/x?a=1', [])).toBe('api.com/x');
  });

  it('escapes only characters that would break the query', () => {
    expect(urlWithParams('api.com/x', [row('q', 'x y&z=1+2%')])).toBe(
      'api.com/x?q=x y%26z%3D1%2B2%25',
    );
  });

  it('round-trips: rows → URL → rows gives the same values', () => {
    const rows = [row('q', 'a&b=c'), row('name', 'Pocket API'), row('flag')];
    const url = urlWithParams('api.com/x', rows);
    const back = paramsFromUrl(url, rows);
    expect(back.map((r) => [r.key, r.value])).toEqual(rows.map((r) => [r.key, r.value]));
  });
});
