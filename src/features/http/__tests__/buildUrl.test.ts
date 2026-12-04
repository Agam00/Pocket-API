import { buildUrl } from '../buildUrl';
import { RequestError } from '../types';
import { row } from '../__fixtures__/requests';

describe('buildUrl', () => {
  it('adds https:// when the scheme is missing', () => {
    expect(buildUrl('api.example.com/users', [])).toBe('https://api.example.com/users');
  });

  it('keeps http:// when the user typed it', () => {
    expect(buildUrl('http://localhost:3000/health', [])).toBe('http://localhost:3000/health');
  });

  it('adds enabled params and skips disabled or empty-key rows', () => {
    const params = [row('page', '2'), row('debug', 'true', false), row('', 'orphan')];
    expect(buildUrl('api.example.com/users', params)).toBe('https://api.example.com/users?page=2');
  });

  it('encodes special characters in params', () => {
    expect(buildUrl('api.example.com/search', [row('q', 'a b&c=d')])).toBe(
      'https://api.example.com/search?q=a+b%26c%3Dd',
    );
  });

  it('rebuilds the query from rows instead of sending it twice', () => {
    // The URL bar already shows ?page=2 (synced), and the rows say the same thing.
    expect(buildUrl('api.example.com/users?page=2', [row('page', '2')])).toBe(
      'https://api.example.com/users?page=2',
    );
  });

  it('drops the #hash, which is never sent to a server', () => {
    expect(buildUrl('api.example.com/docs#intro', [])).toBe('https://api.example.com/docs');
  });

  it('throws invalid-url for an empty URL', () => {
    expect(() => buildUrl('   ', [])).toThrow(RequestError);
    expect(() => buildUrl('   ', [])).toThrow('Enter a URL first.');
  });

  it('throws invalid-url for text that is not a URL', () => {
    expect(() => buildUrl('ht tp://', [])).toThrow(
      expect.objectContaining({ kind: 'invalid-url' }),
    );
  });

  it('rejects schemes other than http and https', () => {
    expect(() => buildUrl('ftp://files.example.com', [])).toThrow(
      'Only http:// and https:// URLs are supported.',
    );
  });
});
