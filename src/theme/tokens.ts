// Design tokens: named values for colors, spacing, corner radius and text sizes.
// Components use these instead of raw numbers and hex codes, so the look can change in one place.
// Light colors only for now (dark mode: see docs/learning-plan.md, feature F1).

export const colors = {
  primary: '#208AEF',
  primaryPressed: '#1A6FC0',
  background: '#FFFFFF',
  surface: '#F2F4F7',
  border: '#D0D5DD',
  text: '#101828',
  textMuted: '#667085',
  textOnPrimary: '#FFFFFF',
  danger: '#D92D20',
  success: '#079455',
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
  md: 10,
  full: 999,
} as const;

export const fontSize = {
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
} as const;
