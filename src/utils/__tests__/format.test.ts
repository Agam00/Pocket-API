import { formatBytes, formatDuration, formatTimeAgo } from '../format';

describe('formatBytes', () => {
  it.each([
    [532, '532 B'],
    [2048, '2.0 KB'],
    [3_500_000, '3.3 MB'],
  ])('%d → %s', (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected);
  });
});

describe('formatDuration', () => {
  it('shows ms under a second and seconds above', () => {
    expect(formatDuration(245.7)).toBe('246 ms');
    expect(formatDuration(1830)).toBe('1.83 s');
  });
});

describe('formatTimeAgo', () => {
  const now = 1_700_000_000_000;
  it.each([
    [10 * 1000, 'just now'],
    [5 * 60 * 1000, '5 min ago'],
    [3 * 60 * 60 * 1000, '3 h ago'],
    [2 * 24 * 60 * 60 * 1000, '2 d ago'],
  ])('%d ms ago → %s', (ago, expected) => {
    expect(formatTimeAgo(now - ago, now)).toBe(expected);
  });
});
