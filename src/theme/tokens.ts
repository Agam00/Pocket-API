// Design tokens: named values for colors, spacing, corner radius and text sizes.
// Components use these instead of raw numbers and hex codes, so the look can change in one place.

// Both palettes have exactly the same names, so a component never cares which one is active:
// it asks for `colors.text` and gets the right one (see useTheme.ts).
export type Colors = {
  primary: string;
  primaryPressed: string;
  background: string; // screens
  surface: string; // cards, chips, inputs' grey areas
  border: string;
  text: string;
  textMuted: string;
  textOnPrimary: string;
  danger: string;
  dangerSurface: string; // background of error boxes
  success: string;
  warning: string;
  highlight: string; // background of search matches
};

export const lightColors: Colors = {
  primary: '#208AEF',
  primaryPressed: '#1A6FC0',
  background: '#FFFFFF',
  surface: '#F2F4F7',
  border: '#D0D5DD',
  text: '#101828',
  textMuted: '#667085',
  textOnPrimary: '#FFFFFF',
  danger: '#D92D20',
  dangerSurface: '#FEF3F2',
  success: '#079455',
  warning: '#B54708',
  highlight: '#FEDF89',
};

// Dark mode isn't "invert everything": backgrounds are very dark grey (not pure black, easier
// on the eyes), text is off-white, and accent colors are a bit LIGHTER so they stay readable
// on a dark background.
export const darkColors: Colors = {
  primary: '#4BA3F5',
  primaryPressed: '#2E90FA',
  background: '#0C111D',
  surface: '#1F242F',
  border: '#333741',
  text: '#F5F5F6',
  textMuted: '#94969C',
  textOnPrimary: '#FFFFFF',
  danger: '#F97066',
  dangerSurface: '#55160C',
  success: '#47CD89',
  warning: '#FDB022',
  highlight: '#7A5A00',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  full: 999,
} as const;

export const fontSize = {
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
} as const;
