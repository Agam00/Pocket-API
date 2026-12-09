import QRCode from 'qrcode';

import { isCurlCommand, parseCurl } from '@/features/curl/parseCurl';
import { normalizeRequest } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';
import { looksLikeUrl } from '@/features/typing/textHelpers';

// ---------- Making a QR code ----------
//
// A QR code is a square grid of black/white "modules" (dots). The library does the hard
// part: it turns text into bits, adds error correction (so a scratched code still reads),
// and lays out the grid. We only DRAW the grid.

export type QrMatrix = {
  size: number; // modules per side (21 for the smallest, up to 177)
  isDark: (row: number, col: number) => boolean;
};

export class QrTooBigError extends Error {
  constructor(length: number) {
    super(`This request is too big for a QR code (${length} characters).`);
    this.name = 'QrTooBigError';
  }
}

// Error correction "M" = up to ~15% of the code can be damaged and it still reads.
// Max text at "M" is about 2,300 bytes; past that the library throws.
export function makeQrMatrix(text: string): QrMatrix {
  let qr: ReturnType<typeof QRCode.create>;
  try {
    qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  } catch {
    throw new QrTooBigError(text.length);
  }
  const { size, data } = qr.modules; // data: one byte per module, row by row (1 = dark)
  return { size, isDark: (row, col) => data[row * size + col] === 1 };
}

// One SVG path for ALL dark modules: "M x y h w v 1 h -w z" draws a w×1 rectangle.
// Neighbouring dark modules in a row are merged into one rectangle, so the path stays small.
export function qrPath(matrix: QrMatrix): string {
  const parts: string[] = [];
  for (let row = 0; row < matrix.size; row++) {
    let col = 0;
    while (col < matrix.size) {
      if (!matrix.isDark(row, col)) {
        col += 1;
        continue;
      }
      const start = col;
      while (col < matrix.size && matrix.isDark(row, col)) col += 1;
      parts.push(`M${start} ${row}h${col - start}v1h${start - col}z`);
    }
  }
  return parts.join('');
}

// ---------- Reading a scanned QR code ----------

export type ScanResult =
  | { kind: 'request'; request: RequestConfig; warnings: string[] }
  | { kind: 'invalid'; message: string };

// A scanned code is UNTRUSTED text (anyone can print a QR code). We only accept:
//   - a curl command (what Pocket API's own QR codes contain), or
//   - a plain http(s) URL (a GET request).
// We never open it, run it or send it: we only fill in the editor, and the user taps Send.
export function readScannedText(text: string): ScanResult {
  const trimmed = text.trim();
  if (isCurlCommand(trimmed)) {
    try {
      const { request, warnings } = parseCurl(trimmed);
      return { kind: 'request', request, warnings };
    } catch (error) {
      return { kind: 'invalid', message: error instanceof Error ? error.message : String(error) };
    }
  }
  if (looksLikeUrl(trimmed) && /^https?:\/\//i.test(trimmed)) {
    return { kind: 'request', request: normalizeRequest({ url: trimmed }), warnings: [] };
  }
  return {
    kind: 'invalid',
    message: "This QR code doesn't contain a request (a curl command or an http(s) link).",
  };
}
