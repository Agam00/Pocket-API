import { toCurl } from '@/features/curl/toCurl';
import { makeConfig } from '@/features/http/__fixtures__/requests';
import { createKeyValue } from '@/types/http';

import { makeQrMatrix, qrPath, QrTooBigError, readScannedText } from '../qr';

describe('makeQrMatrix', () => {
  it('short text fits the smallest QR code (21 × 21)', () => {
    expect(makeQrMatrix('hi').size).toBe(21);
  });

  it('has the finder square in the top-left corner (7 dark, then 1 light)', () => {
    const qr = makeQrMatrix('hi');
    for (let col = 0; col < 7; col++) expect(qr.isDark(0, col)).toBe(true);
    expect(qr.isDark(0, 7)).toBe(false);
  });

  it('longer text needs a bigger grid', () => {
    expect(makeQrMatrix('x'.repeat(500)).size).toBeGreaterThan(21);
  });

  it('throws a friendly error when the text is too big', () => {
    expect(() => makeQrMatrix('x'.repeat(5000))).toThrow(QrTooBigError);
    expect(() => makeQrMatrix('x'.repeat(5000))).toThrow('too big for a QR code (5000 characters)');
  });
});

describe('qrPath', () => {
  it('merges dark neighbours in a row into one rectangle', () => {
    // A fake 3×3 grid: row 0 = ■■□, row 1 = □□■, row 2 = empty
    const dark = [
      [true, true, false],
      [false, false, true],
      [false, false, false],
    ];
    const path = qrPath({ size: 3, isDark: (r, c) => dark[r][c] });
    expect(path).toBe('M0 0h2v1h-2zM2 1h1v1h-1z');
  });

  it('starts with the 7-wide finder square for a real code', () => {
    expect(qrPath(makeQrMatrix('hi')).startsWith('M0 0h7v1h-7z')).toBe(true);
  });
});

describe('readScannedText', () => {
  it('round trip: request → curl (QR text) → the same request', () => {
    const original = makeConfig({
      method: 'POST',
      url: '{{baseUrl}}/users',
      headers: [{ ...createKeyValue(), key: 'Content-Type', value: 'application/json' }],
      bodyType: 'json',
      body: '{"name":"Agam"}',
    });
    const result = readScannedText(toCurl(original));
    expect(result.kind).toBe('request');
    if (result.kind !== 'request') return;
    expect(result.request.method).toBe('POST');
    expect(result.request.url).toBe('{{baseUrl}}/users'); // variables stay placeholders
    expect(JSON.parse(result.request.body)).toEqual({ name: 'Agam' }); // import pretty-prints JSON
    expect(result.request.headers.map((h) => [h.key, h.value])).toContainEqual([
      'Content-Type',
      'application/json',
    ]);
  });

  it('a plain http(s) link becomes a GET request', () => {
    const result = readScannedText('  https://api.example.com/items?x=1 \n');
    expect(result).toMatchObject({
      kind: 'request',
      request: { method: 'GET', url: 'https://api.example.com/items?x=1' },
    });
  });

  it('rejects anything else: text, Wi-Fi codes, other link types', () => {
    for (const text of [
      'hello world',
      'WIFI:S:Home;T:WPA;P:secret;;',
      'javascript:alert(1)',
      'tel:123',
      '',
    ]) {
      expect(readScannedText(text).kind).toBe('invalid');
    }
  });

  it('a broken curl command explains what is wrong', () => {
    const result = readScannedText("curl -X POST 'https://a.dev");
    expect(result.kind).toBe('invalid');
  });
});
