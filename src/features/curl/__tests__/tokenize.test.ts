import { CurlParseError, tokenize } from '../tokenize';

describe('tokenize', () => {
  it('splits on whitespace', () => {
    expect(tokenize('curl  -s   https://x.dev')).toEqual(['curl', '-s', 'https://x.dev']);
  });

  it('keeps single-quoted text literally', () => {
    expect(tokenize(`curl -H 'Accept: "json" $HOME'`)).toEqual([
      'curl',
      '-H',
      'Accept: "json" $HOME',
    ]);
  });

  it('handles escapes inside double quotes', () => {
    expect(tokenize(String.raw`curl -d "{\"a\":\"b\\c\"}"`)).toEqual([
      'curl',
      '-d',
      '{"a":"b\\c"}',
    ]);
  });

  it("handles $'...' quotes with \\n and \\'", () => {
    expect(tokenize(String.raw`curl --data-raw $'line1\nit\'s'`)).toEqual([
      'curl',
      '--data-raw',
      "line1\nit's",
    ]);
  });

  it('joins quoted and unquoted parts of one word', () => {
    expect(tokenize(`a'b c'"d"e`)).toEqual(['ab cde']);
  });

  it('keeps an empty quoted word', () => {
    expect(tokenize(`curl -d '' x`)).toEqual(['curl', '-d', '', 'x']);
  });

  it('skips line continuations: \\ (bash), ^ (cmd), ` (PowerShell)', () => {
    const input = 'curl \\\n  -s \\\r\n  https://a.dev ^\n -v `\n -k';
    expect(tokenize(input)).toEqual(['curl', '-s', 'https://a.dev', '-v', '-k']);
  });

  it('skips a continuation whose newline was turned into a space', () => {
    expect(tokenize('curl \\ -s \\ https://a.dev')).toEqual(['curl', '-s', 'https://a.dev']);
  });

  it('throws on an unclosed quote', () => {
    expect(() => tokenize(`curl 'oops`)).toThrow(CurlParseError);
    expect(() => tokenize(`curl "oops`)).toThrow(CurlParseError);
  });
});
