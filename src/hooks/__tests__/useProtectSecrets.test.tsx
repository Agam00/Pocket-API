import { act, renderHook } from '@testing-library/react-native';
import { allowScreenCaptureAsync, preventScreenCaptureAsync } from 'expo-screen-capture';

import { useSettingsStore } from '@/store/settingsStore';

import { SECRETS_CAPTURE_KEY, useProtectSecrets } from '../useProtectSecrets';

// Native module → fakes we can inspect.
jest.mock('expo-screen-capture', () => ({
  preventScreenCaptureAsync: jest.fn(async () => {}),
  allowScreenCaptureAsync: jest.fn(async () => {}),
}));
// No navigator in a unit test: treat "focused" like "mounted" (focus = mount, blur = unmount).
// (jest.mock factories run before the imports, so React is required inside the factory.)
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    useFocusEffect: (effect: () => void | (() => void)) => useEffect(effect, [effect]),
  };
});
// settingsStore persists to expo-sqlite's key-value store: native, so faked too.
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));

const prevent = preventScreenCaptureAsync as jest.Mock;
const allow = allowScreenCaptureAsync as jest.Mock;

describe('useProtectSecrets', () => {
  beforeEach(() => {
    prevent.mockClear();
    allow.mockClear();
    useSettingsStore.getState().setProtectSecrets(true);
  });

  it('is on by default (safe default)', () => {
    expect(useSettingsStore.getInitialState().protectSecrets).toBe(true);
  });

  it('blocks capture while the screen is focused, with our own key', async () => {
    await renderHook(() => useProtectSecrets());
    expect(prevent).toHaveBeenCalledWith(SECRETS_CAPTURE_KEY);
  });

  it('allows capture again when the screen goes away', async () => {
    const { unmount } = await renderHook(() => useProtectSecrets());
    await act(async () => unmount());
    expect(allow).toHaveBeenCalledWith(SECRETS_CAPTURE_KEY);
  });

  it('does nothing when the user turned it off', async () => {
    useSettingsStore.getState().setProtectSecrets(false);
    await renderHook(() => useProtectSecrets());
    expect(prevent).not.toHaveBeenCalled();
  });

  it('reacts when the setting changes while the screen is open', async () => {
    await renderHook(() => useProtectSecrets());
    await act(async () => useSettingsStore.getState().setProtectSecrets(false));
    expect(allow).toHaveBeenCalledWith(SECRETS_CAPTURE_KEY);
  });
});
