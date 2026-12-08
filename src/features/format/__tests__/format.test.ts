import { formatMarkup, tokenizeMarkup } from '../formatMarkup';
import { detectFileType, hexDump } from '../hexDump';

describe('formatMarkup (XML)', () => {
  it('indents nested tags and keeps short text on one line', () => {
    expect(
      formatMarkup('<?xml version="1.0"?><root><item id="1"><name>Ana</name></item></root>'),
    ).toBe(
      [
        '<?xml version="1.0"?>',
        '<root>',
        '  <item id="1">',
        '    <name>Ana</name>',
        '  </item>',
        '</root>',
      ].join('\n'),
    );
  });

  it('treats blank space inside a tag as empty', () => {
    expect(formatMarkup('<html><head>\n  </head></html>')).toBe(
      ['<html>', '  <head></head>', '</html>'].join('\n'),
    );
  });

  it('handles self-closing and empty tags', () => {
    expect(formatMarkup('<a><b/><c></c></a>')).toBe(
      ['<a>', '  <b/>', '  <c></c>', '</a>'].join('\n'),
    );
  });

  it('keeps comments and CDATA whole, even with ">" inside', () => {
    expect(formatMarkup('<a><!-- x > y --><![CDATA[1 > 0 <ok>]]></a>')).toBe(
      ['<a>', '  <!-- x > y -->', '  <![CDATA[1 > 0 <ok>]]>', '</a>'].join('\n'),
    );
  });

  it('re-formats already indented XML the same way (idempotent)', () => {
    const once = formatMarkup('<a><b>1</b><c>2</c></a>');
    expect(formatMarkup(once)).toBe(once);
  });

  it('never throws on broken markup', () => {
    expect(() => formatMarkup('<a><b>oops</a> < not a tag <')).not.toThrow();
    expect(() => formatMarkup('<unclosed attr="x"')).not.toThrow();
  });
});

describe('formatMarkup (HTML)', () => {
  it('knows void tags like <br> and <img> never close', () => {
    expect(formatMarkup('<p>Hi<br>there<img src="a.png"></p>')).toBe(
      ['<p>', '  Hi', '  <br>', '  there', '  <img src="a.png">', '</p>'].join('\n'),
    );
  });

  it('keeps <script> contents exactly as they are', () => {
    const tokens = tokenizeMarkup('<script>if (a < b) { x("<p>") }</script>');
    expect(tokens.map((t) => t.kind)).toEqual(['open', 'text', 'close']);
    expect(tokens[1].text).toBe('if (a < b) { x("<p>") }');
  });

  it('formats a small page', () => {
    expect(
      formatMarkup(
        '<!DOCTYPE html><html><head><title>T</title></head><body><h1>Hi</h1></body></html>',
      ),
    ).toBe(
      [
        '<!DOCTYPE html>',
        '<html>',
        '  <head>',
        '    <title>T</title>',
        '  </head>',
        '  <body>',
        '    <h1>Hi</h1>',
        '  </body>',
        '</html>',
      ].join('\n'),
    );
  });
});

describe('hexDump', () => {
  it('prints offset, hex bytes and printable characters, 8 per line', () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x41]);
    expect(hexDump(bytes)).toBe(
      ['00000000  89 50 4e 47 0d 0a 1a 0a  .PNG....', '00000008  41                       A'].join(
        '\n',
      ),
    );
  });

  it('is empty for no bytes', () => {
    expect(hexDump(new Uint8Array())).toBe('');
  });
});

describe('detectFileType', () => {
  const bytes = (...b: number[]) => new Uint8Array(b);

  it.each([
    ['PNG image', bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0)],
    ['JPEG image', bytes(0xff, 0xd8, 0xff, 0xe0)],
    ['GIF image', bytes(0x47, 0x49, 0x46, 0x38, 0x39, 0x61)],
    ['PDF document', bytes(0x25, 0x50, 0x44, 0x46, 0x2d)],
    ['GZIP archive', bytes(0x1f, 0x8b, 0x08)],
  ])('recognises a %s', (name, data) => {
    expect(detectFileType(data)).toBe(name);
  });

  it('recognises WebP ("RIFF....WEBP")', () => {
    const webp = new TextEncoder().encode('RIFF\u0000\u0000\u0000\u0000WEBPVP8 ');
    expect(detectFileType(webp)).toBe('WebP image');
  });

  it('returns null for unknown bytes or too few bytes', () => {
    expect(detectFileType(bytes(1, 2, 3, 4, 5))).toBeNull();
    expect(detectFileType(bytes(0x89))).toBeNull();
  });
});
