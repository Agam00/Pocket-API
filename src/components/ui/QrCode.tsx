import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

import { qrPath, type QrMatrix } from '@/features/qr/qr';

// The "quiet zone": scanners need a blank border of 4 modules around the code to find it.
const QUIET = 4;

type QrCodeProps = { matrix: QrMatrix; size: number; accessibilityLabel: string };

// Draws a QR code with SVG. The viewBox is in MODULES (one unit = one dot), and SVG scales
// it to `size` pixels, so the code is sharp at any size.
// The parent builds the matrix (makeQrMatrix), so it can handle "too big" before rendering.
export function QrCode({ matrix, size, accessibilityLabel }: QrCodeProps) {
  const path = useMemo(() => qrPath(matrix), [matrix]);
  const box = matrix.size + QUIET * 2;

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`${-QUIET} ${-QUIET} ${box} ${box}`}
      accessible
      accessibilityLabel={accessibilityLabel}
    >
      {/* Always black on white, even in dark mode: scanners expect dark dots on light. */}
      <Rect x={-QUIET} y={-QUIET} width={box} height={box} fill="#FFFFFF" />
      <Path d={path} fill="#000000" />
    </Svg>
  );
}
