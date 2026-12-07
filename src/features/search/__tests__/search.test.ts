import type { HistoryEntry } from '@/features/history/historyRepo';
import { makeConfig } from '@/features/http/__fixtures__/requests';

import {
  escapeLike,
  filterHistory,
  isErrorEntry,
  likeClause,
  matchesWords,
  searchWords,
} from '../search';

function entry(
  id: number,
  method: HistoryEntry['request']['method'],
  url: string,
  status: number | null,
  errorKind: string | null = null,
): HistoryEntry {
  return {
    id,
    request: makeConfig({ method, url }),
    status,
    errorKind,
    durationMs: 10,
    sizeBytes: 1,
    createdAt: id,
  };
}

const entries = [
  entry(1, 'GET', 'https://api.dev/users', 200),
  entry(2, 'POST', 'https://api.dev/users', 422),
  entry(3, 'GET', 'https://shop.dev/items', null, 'timeout'),
  entry(4, 'DELETE', 'https://api.dev/users/7', 204),
];
const ids = (list: HistoryEntry[]) => list.map((e) => e.id);

describe('searchWords', () => {
  it('lowercases, splits on any whitespace and removes duplicates', () => {
    expect(searchWords('  POST\tusers  post ')).toEqual(['post', 'users']);
  });

  it('returns [] for an empty query', () => {
    expect(searchWords('   ')).toEqual([]);
  });
});

describe('matchesWords', () => {
  it('needs every word, in any order', () => {
    expect(matchesWords('POST https://api.dev/users', ['users', 'post'])).toBe(true);
    expect(matchesWords('POST https://api.dev/users', ['users', 'get'])).toBe(false);
  });
});

describe('filterHistory', () => {
  it('returns everything for an empty query and "all"', () => {
    expect(ids(filterHistory(entries, ''))).toEqual([1, 2, 3, 4]);
  });

  it('matches method, URL and status together', () => {
    expect(ids(filterHistory(entries, 'post users'))).toEqual([2]);
    expect(ids(filterHistory(entries, '422'))).toEqual([2]);
    expect(ids(filterHistory(entries, 'shop'))).toEqual([3]);
  });

  it('matches the error kind of failed requests', () => {
    expect(ids(filterHistory(entries, 'timeout'))).toEqual([3]);
  });

  it('filters successes and errors', () => {
    expect(ids(filterHistory(entries, '', 'success'))).toEqual([1, 4]);
    expect(ids(filterHistory(entries, '', 'errors'))).toEqual([2, 3]);
  });

  it('combines the text and the filter', () => {
    expect(ids(filterHistory(entries, 'users', 'errors'))).toEqual([2]);
  });
});

describe('isErrorEntry', () => {
  it('treats 4xx, 5xx and no response as errors', () => {
    expect(isErrorEntry(entry(1, 'GET', 'x', 399))).toBe(false);
    expect(isErrorEntry(entry(1, 'GET', 'x', 400))).toBe(true);
    expect(isErrorEntry(entry(1, 'GET', 'x', 503))).toBe(true);
    expect(isErrorEntry(entry(1, 'GET', 'x', null, 'network'))).toBe(true);
  });
});

describe('escapeLike', () => {
  it('escapes LIKE wildcards and the escape character itself', () => {
    expect(escapeLike('50%')).toBe('50\\%');
    expect(escapeLike('user_id')).toBe('user\\_id');
    expect(escapeLike('a\\b')).toBe('a\\\\b');
    expect(escapeLike('plain')).toBe('plain');
  });
});

describe('likeClause', () => {
  it('matches everything when there are no words', () => {
    expect(likeClause([], ['a'])).toEqual({ sql: '1', args: [] });
  });

  it('ORs the columns for one word and ANDs the words', () => {
    const { sql, args } = likeClause(['get', '50%'], ['name', 'url']);
    expect(sql).toBe(
      "(name LIKE ? ESCAPE '\\' OR url LIKE ? ESCAPE '\\') AND " +
        "(name LIKE ? ESCAPE '\\' OR url LIKE ? ESCAPE '\\')",
    );
    expect(args).toEqual(['%get%', '%get%', '%50\\%%', '%50\\%%']);
  });

  it('never puts the search text inside the SQL', () => {
    const { sql } = likeClause(["'; DROP TABLE x; --"], ['name']);
    expect(sql).not.toContain('DROP');
  });
});
