// Design tokens: named values for colors, spacing, corner radius and text styles.
// Components use these instead of raw numbers and hex codes, so the look changes in one place.
//
// v3 "redesign" (Google Stitch project "Pocket API Mobile Redesign"): a warm, Material 3 style
// palette. Burnt-orange primary, teal secondary, cream surfaces; flat pills and outlined cards.
// The color ROLES follow Material 3 naming (primary / onPrimary / surfaceContainer…), which is
// what the design was made with, so a design value maps 1:1 to a token.

export type Colors = {
  // ---- Material 3 roles (from the design) ----
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  background: string;
  surface: string;
  surfaceDim: string;
  surfaceContainerLowest: string; // cards
  surfaceContainerLow: string;
  surfaceContainer: string; // round icon buttons, quick keys
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceVariant: string; // the active tab pill
  onSurface: string;
  onSurfaceVariant: string; // secondary text
  outline: string;
  outlineVariant: string; // card borders, dividers
  inverseSurface: string;
  inverseOnSurface: string;
  statusSuccess: string;
  statusSuccessContainer: string;
  onStatusSuccessContainer: string;
  statusInfo: string;
  statusInfoContainer: string;
  onStatusInfoContainer: string;
  statusWarning: string;
  statusWarningContainer: string;
  onStatusWarningContainer: string;

  // ---- Older names, kept as aliases so every screen keeps working while it's rebuilt ----
  primaryPressed: string;
  primaryEdge: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  card: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textOnPrimary: string;
  danger: string;
  dangerEdge: string;
  dangerSurface: string;
  success: string;
  successEdge: string;
  successSurface: string;
  warning: string;
  highlight: string;
};

const lightRoles = {
  primary: '#9B2F00',
  onPrimary: '#FFFFFF',
  primaryContainer: '#C2410C',
  onPrimaryContainer: '#FFECE7',
  secondary: '#006A63',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#99EFE5',
  onSecondaryContainer: '#006F67',
  tertiary: '#0051AF',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  background: '#FFF8F5',
  surface: '#FFF8F5',
  surfaceDim: '#E2D8D2',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FCF2EB',
  surfaceContainer: '#F6ECE6',
  surfaceContainerHigh: '#F0E6E0',
  surfaceContainerHighest: '#EAE1DA',
  surfaceVariant: '#FFDBD0',
  onSurface: '#1F1B17',
  onSurfaceVariant: '#59413A',
  outline: '#8D7168',
  outlineVariant: '#E1BFB5',
  inverseSurface: '#342F2B',
  inverseOnSurface: '#F9EFE8',
  statusSuccess: '#047857',
  statusSuccessContainer: '#D1FAE5',
  onStatusSuccessContainer: '#065F46',
  statusInfo: '#0369A1',
  statusInfoContainer: '#E0F2FE',
  onStatusInfoContainer: '#075985',
  statusWarning: '#B45309',
  statusWarningContainer: '#FEF3C7',
  onStatusWarningContainer: '#92400E',
};

const darkRoles = {
  primary: '#FFB59D',
  onPrimary: '#5D1800',
  primaryContainer: '#C2410C',
  onPrimaryContainer: '#FFECE7',
  secondary: '#80D5CB',
  onSecondary: '#003733',
  secondaryContainer: '#007068',
  onSecondaryContainer: '#9AF0E5',
  tertiary: '#ADC6FF',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  background: '#17130F',
  surface: '#17130F',
  surfaceDim: '#17130F',
  surfaceContainerLowest: '#110D0A',
  surfaceContainerLow: '#1F1B17',
  surfaceContainer: '#231F1B',
  surfaceContainerHigh: '#2E2925',
  surfaceContainerHighest: '#393430',
  surfaceVariant: '#59413A',
  onSurface: '#EAE1DA',
  onSurfaceVariant: '#E1BFB5',
  outline: '#A88A81',
  outlineVariant: '#59413A',
  inverseSurface: '#EAE1DA',
  inverseOnSurface: '#342F2B',
  // Status colors are a bit lighter in dark mode, so they stay readable on dark surfaces.
  statusSuccess: '#34D399',
  statusSuccessContainer: '#064E3B',
  onStatusSuccessContainer: '#A7F3D0',
  statusInfo: '#7DD3FC',
  statusInfoContainer: '#0C4A6E',
  onStatusInfoContainer: '#BAE6FD',
  statusWarning: '#FBBF24',
  statusWarningContainer: '#78350F',
  onStatusWarningContainer: '#FDE68A',
};

// The old names, expressed with the new roles.
function withAliases(r: typeof lightRoles): Colors {
  return {
    ...r,
    primaryPressed: r.primaryContainer,
    primaryEdge: r.primary,
    primarySoft: r.surfaceVariant,
    accent: r.statusWarning,
    accentSoft: r.statusWarningContainer,
    card: r.surfaceContainerLowest,
    border: r.outlineVariant,
    borderStrong: r.outline,
    text: r.onSurface,
    textMuted: r.onSurfaceVariant,
    textOnPrimary: r.onPrimary,
    danger: r.error,
    dangerEdge: r.onErrorContainer,
    dangerSurface: r.errorContainer,
    success: r.statusSuccess,
    successEdge: r.onStatusSuccessContainer,
    successSurface: r.statusSuccessContainer,
    warning: r.statusWarning,
    highlight: r.statusWarningContainer,
  };
}

export const lightColors: Colors = withAliases(lightRoles);
export const darkColors: Colors = withAliases(darkRoles);

// Solid fills for method pills, status badges and chart bars, with white text on top.
// Same in both themes (from the design: all reach at least 4.5:1 with white).
export const fills = {
  green: '#047857', // GET, 2xx
  amber: '#B45309', // POST, 4xx
  sky: '#0369A1', // PUT, 3xx
  violet: '#6D28D9', // PATCH
  red: '#B91C1C', // DELETE, 5xx
  indigo: '#4338CA', // HEAD
  slate: '#475569', // OPTIONS, unknown
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 6,
  default: 8,
  md: 12, // cards
  lg: 16,
  xl: 24, // sheets
  full: 999, // pills
} as const;

// Kept for components that still draw a raised edge; the new design is flat.
export const EDGE = 0;

// Minimum touch target from the design (48 px).
export const TOUCH = 48;

// Fonts (loaded in the root layout). On Android, `fontWeight` can't pick a weight of a custom
// font: each weight is its own font file, so we choose the FAMILY.
//   Bricolage Grotesque → display & headlines; Spline Sans → titles, body, labels;
//   Spline Sans Mono → URLs, JSON, code, method names.
export const fonts = {
  display: 'BricolageGrotesque_700Bold',
  headline: 'BricolageGrotesque_700Bold',
  headlineSemi: 'BricolageGrotesque_600SemiBold',
  body: 'SplineSans_400Regular',
  medium: 'SplineSans_500Medium',
  semibold: 'SplineSans_600SemiBold',
  bold: 'SplineSans_700Bold',
  black: 'BricolageGrotesque_700Bold',
  mono: 'SplineSansMono_500Medium',
  monoRegular: 'SplineSansMono_400Regular',
  monoBold: 'SplineSansMono_600SemiBold',
} as const;

export const fontSize = {
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
} as const;

// The design's type scale. Spread into a style: `title: { ...type.titleMd, color: … }`.
export const type = {
  displayLg: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.25 },
  headlineLg: { fontFamily: fonts.headline, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  headlineMd: { fontFamily: fonts.headlineSemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.1 },
  titleMd: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  bodyMd: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  bodySm: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  labelLg: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18, letterSpacing: 0.1 },
  labelSm: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.3 },
  monoMd: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 19 },
  monoSm: { fontFamily: fonts.monoRegular, fontSize: 12, lineHeight: 18 },
} as const;
