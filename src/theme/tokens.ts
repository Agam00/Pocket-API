// Design tokens: named values for colors, spacing, corner radius and text sizes.
// Components use these instead of raw numbers and hex codes, so the look can change in one place.
//
// The "playful" look (v2, designed in Google Stitch): warm cream background, white cards,
// indigo primary, and CHUNKY elements: every button has a darker "edge" color drawn as a thick
// bottom border, so it looks like a physical key you can press (like Duolingo).

// Both palettes have exactly the same names, so a component never cares which one is active:
// it asks for `colors.text` and gets the right one (see useTheme.ts).
export type Colors = {
  primary: string;
  primaryPressed: string;
  primaryEdge: string; // the darker "3D" bottom edge of primary buttons
  primarySoft: string; // light tint: selected chips, active tab pill background
  accent: string; // sunny yellow: highlights, celebration banners
  accentSoft: string;
  background: string; // screens
  card: string; // cards and inputs ON the background
  surface: string; // grey areas: unselected chips, segmented controls, code boxes
  border: string;
  borderStrong: string; // the chunky bottom edge of cards and secondary buttons
  text: string;
  textMuted: string;
  textOnPrimary: string;
  danger: string;
  dangerEdge: string;
  dangerSurface: string; // background of error boxes
  success: string;
  successEdge: string;
  successSurface: string;
  warning: string;
  highlight: string; // background of search matches
};

export const lightColors: Colors = {
  primary: '#5B5BF7',
  primaryPressed: '#4A4AE6',
  primaryEdge: '#3D3DD1',
  primarySoft: '#ECECFF',
  accent: '#FFC93C',
  accentSoft: '#FFF4D6',
  background: '#FFF9F2',
  card: '#FFFFFF',
  surface: '#F6EEE4',
  border: '#F1E7DB',
  borderStrong: '#E5D8C8',
  text: '#1E1B4B',
  textMuted: '#6E6A8F', // darker than the Stitch #7A7699, so small text passes contrast (4.5:1)
  textOnPrimary: '#FFFFFF',
  danger: '#D1343B',
  dangerEdge: '#A3242B',
  dangerSurface: '#FFECEE',
  success: '#0A7D58', // text-safe mint (4.5:1+); brighter fills are in `fills`
  successEdge: '#06603F',
  successSurface: '#E3F8F0',
  warning: '#A85A06',
  highlight: '#FFE08A',
};

// Dark mode isn't "invert everything": backgrounds are deep indigo (not pure black, easier
// on the eyes), text is off-white, and accent colors are a bit LIGHTER so they stay readable.
export const darkColors: Colors = {
  primary: '#7B7BFF',
  primaryPressed: '#8E8EFF',
  primaryEdge: '#4F4FD6',
  primarySoft: '#2D2A66',
  accent: '#FFC93C',
  accentSoft: '#3A3320',
  background: '#14122B',
  card: '#221F45',
  surface: '#2A2654',
  border: '#2F2B5C',
  borderStrong: '#3B3670',
  text: '#F4F2FF',
  textMuted: '#A9A5CC',
  textOnPrimary: '#FFFFFF',
  danger: '#FF7A85',
  dangerEdge: '#C94452',
  dangerSurface: '#4A1A2A',
  success: '#3DDBA6',
  successEdge: '#17A076',
  successSurface: '#123D35',
  warning: '#FFB561',
  highlight: '#7A5A00',
};

// Bright fills for pills, badges and chart bars (white bold text on them). Same in both themes.
// A bit deeper than the Stitch mock-up (#22C993, #FF9F43...): white text on those was ~2:1,
// these all reach at least 3:1, the minimum for bold text and UI shapes.
export const fills = {
  mint: '#14A37A',
  indigo: '#5B5BF7',
  orange: '#E07B0C',
  purple: '#9455F5',
  coral: '#E5484D',
  grey: '#75719A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 16, // buttons, cards, inputs: the chunky rounded look
  lg: 20,
  full: 999,
} as const;

// How tall the chunky "3D" bottom edge is.
export const EDGE = 4;

export const fontSize = {
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
} as const;

// Custom fonts (loaded in the root layout). On Android, `fontWeight` can't pick a weight of a
// custom font: each weight is its own font file, so we choose the FAMILY instead.
export const fonts = {
  semibold: 'Nunito_700Bold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;
