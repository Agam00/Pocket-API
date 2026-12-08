// Binary responses (images, PDFs, zips) can't be shown as text. A hex dump shows the raw
// bytes instead, and the first few bytes ("magic numbers") usually tell what the file is.

const hex = (byte: number) => byte.toString(16).padStart(2, '0');

// 8 bytes per line fits a phone screen:
// 00000000  89 50 4e 47 0d 0a 1a 0a  .PNG....
export function hexDump(bytes: Uint8Array, bytesPerLine = 8): string {
  const lines: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += bytesPerLine) {
    const chunk = bytes.subarray(offset, offset + bytesPerLine);
    const hexPart = Array.from(chunk, hex)
      .join(' ')
      .padEnd(bytesPerLine * 3 - 1, ' ');
    // Printable ASCII (space to ~) as itself, anything else as "."
    const textPart = Array.from(chunk, (b) =>
      b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.',
    ).join('');
    lines.push(`${offset.toString(16).padStart(8, '0')}  ${hexPart}  ${textPart}`);
  }
  return lines.join('\n');
}

// Known file signatures ("magic bytes" at the very start of a file).
const SIGNATURES: { name: string; bytes: number[] }[] = [
  { name: 'PNG image', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { name: 'JPEG image', bytes: [0xff, 0xd8, 0xff] },
  { name: 'GIF image', bytes: [0x47, 0x49, 0x46, 0x38] }, // "GIF8"
  { name: 'PDF document', bytes: [0x25, 0x50, 0x44, 0x46] }, // "%PDF"
  { name: 'ZIP archive (also .docx, .xlsx, .apk)', bytes: [0x50, 0x4b, 0x03, 0x04] }, // "PK.."
  { name: 'GZIP archive', bytes: [0x1f, 0x8b] },
];

export function detectFileType(bytes: Uint8Array): string | null {
  // WebP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP'
  ) {
    return 'WebP image';
  }
  const match = SIGNATURES.find((sig) => sig.bytes.every((b, i) => bytes[i] === b));
  return match?.name ?? null;
}
