import { StyleSheet, useColorScheme } from 'react-native';

import { useSettingsStore } from '@/store/settingsStore';

import { darkColors, lightColors, type Colors } from './tokens';

// Whatever StyleSheet.create accepts (React Native doesn't export this type by name).
type StyleSheetInput = Parameters<typeof StyleSheet.create>[0];

export type ColorScheme = 'light' | 'dark';

// Which theme to show: the user's choice in Settings, or the phone's setting for "system".
export function useColorSchemeName(): ColorScheme {
  const system = useColorScheme(); // 'light' | 'dark' | null (null = unknown → light)
  const preference = useSettingsStore((state) => state.themePreference);
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light';
  return preference;
}

export function useTheme(): { scheme: ColorScheme; colors: Colors } {
  const scheme = useColorSchemeName();
  return { scheme, colors: scheme === 'dark' ? darkColors : lightColors };
}

// Styles that depend on the theme.
//
// Before: `const styles = StyleSheet.create({...colors.text...})` runs ONCE when the file
// loads, so the colors are frozen. After:
//
//   const useStyles = makeStyles((colors) => ({ title: { color: colors.text } }));
//   function Title() { const styles = useStyles(); ... }
//
// Each palette's styles are created once and cached, so switching theme is cheap and a
// component gets the SAME style object on every render (no needless re-renders).
//
// Typing note: `S & StyleSheetInput` (the same trick StyleSheet.create uses) makes TypeScript
// check the object against style types while you write it, so 'row' stays the literal 'row'
// instead of being widened to `string` (which styles would reject).
export function makeStyles<S extends StyleSheetInput>(
  factory: (colors: Colors) => S & StyleSheetInput,
) {
  const cache = new Map<Colors, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const { colors } = useTheme();
    let styles = cache.get(colors);
    if (!styles) {
      styles = StyleSheet.create(factory(colors));
      cache.set(colors, styles);
    }
    return styles;
  };
}
