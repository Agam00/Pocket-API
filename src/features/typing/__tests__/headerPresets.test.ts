import { row } from '@/features/http/__fixtures__/requests';

import { applyHeaderPreset, suggestHeaderNames } from '../headerPresets';

describe('suggestHeaderNames', () => {
  it('suggests common headers by prefix, ignoring case', () => {
    expect(suggestHeaderNames('con')).toEqual(['Content-Type']);
    expect(suggestHeaderNames('ACC')).toEqual(['Accept', 'Accept-Encoding', 'Accept-Language']);
  });

  it("doesn't suggest the exact name already typed, or anything for empty input", () => {
    expect(suggestHeaderNames('accept')).toEqual(['Accept-Encoding', 'Accept-Language']);
    expect(suggestHeaderNames('')).toEqual([]);
  });
});

describe('applyHeaderPreset', () => {
  it('adds the preset headers', () => {
    const result = applyHeaderPreset([], [['Content-Type', 'application/json']]);
    expect(result.map((r) => [r.key, r.value, r.enabled])).toEqual([
      ['Content-Type', 'application/json', true],
    ]);
  });

  it('updates an existing header (any case) instead of duplicating it', () => {
    const existing = row('content-type', 'text/plain', false);
    const result = applyHeaderPreset([existing], [['Content-Type', 'application/json']]);
    expect(result).toEqual([
      { ...existing, key: 'Content-Type', value: 'application/json', enabled: true },
    ]);
  });

  it('drops empty placeholder rows first', () => {
    const result = applyHeaderPreset([row('', '')], [['Accept', 'application/json']]);
    expect(result.map((r) => r.key)).toEqual(['Accept']);
  });
});
