import { act, renderHook } from '@testing-library/react-native';

import { useSettingsStore } from '@/store/settingsStore';

import { darkColors, lightColors } from '../tokens';
import { makeStyles, useTheme } from '../useTheme';

// settingsStore saves to expo-sqlite's key-value store: native code that only exists on a
// phone. In Jest we replace it with an in-memory Map.
jest.mock('expo-sqlite/kv-store', () => {
  const data = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (key: string) => data.get(key) ?? null,
      setItem: async (key: string, value: string) => void data.set(key, value),
      removeItem: async (key: string) => void data.delete(key),
    },
  };
});

const useStyles = makeStyles((colors) => ({ title: { color: colors.text, fontWeight: '700' } }));

describe('useTheme', () => {
  afterEach(() => useSettingsStore.getState().setThemePreference('system'));

  it('uses the dark palette when the user picks Dark', async () => {
    useSettingsStore.getState().setThemePreference('dark');
    const { result } = await renderHook(() => useTheme());
    expect(result.current).toEqual({ scheme: 'dark', colors: darkColors });
  });

  it('uses the light palette when the user picks Light', async () => {
    useSettingsStore.getState().setThemePreference('light');
    const { result } = await renderHook(() => useTheme());
    expect(result.current).toEqual({ scheme: 'light', colors: lightColors });
  });

  it('switches live when the preference changes', async () => {
    useSettingsStore.getState().setThemePreference('light');
    const { result } = await renderHook(() => useTheme());
    await act(async () => useSettingsStore.getState().setThemePreference('dark'));
    expect(result.current.scheme).toBe('dark');
  });
});

describe('makeStyles', () => {
  afterEach(() => useSettingsStore.getState().setThemePreference('system'));

  it('builds styles from the current palette', async () => {
    useSettingsStore.getState().setThemePreference('dark');
    const { result } = await renderHook(() => useStyles());
    expect(result.current.title.color).toBe(darkColors.text);
  });

  it('returns the SAME object on every render (cached per palette)', async () => {
    useSettingsStore.getState().setThemePreference('light');
    const { result, rerender } = await renderHook(() => useStyles());
    const first = result.current;
    await rerender({});
    expect(result.current).toBe(first);
  });

  it('returns a different object for the other palette', async () => {
    useSettingsStore.getState().setThemePreference('light');
    const { result } = await renderHook(() => useStyles());
    const light = result.current;
    await act(async () => useSettingsStore.getState().setThemePreference('dark'));
    expect(result.current).not.toBe(light);
    expect(result.current.title.color).toBe(darkColors.text);
  });
});
