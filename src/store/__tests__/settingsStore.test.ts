import { act, renderHook } from '@testing-library/react-native';

import { SLIDES } from '@/app/onboarding';

import { useSettingsHydrated, useSettingsStore } from '../settingsStore';

// A fake key-value store we can inspect. The `mock` prefix lets jest.mock's factory use it.
const mockData = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockData.get(key) ?? null,
    setItem: async (key: string, value: string) => void mockData.set(key, value),
    removeItem: async (key: string) => void mockData.delete(key),
  },
}));
// The onboarding screen file imports navigation; only its SLIDES data is used here.
jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));

describe('onboarding flag', () => {
  it('a new user has not seen onboarding', () => {
    expect(useSettingsStore.getInitialState().hasOnboarded).toBe(false);
  });

  it('finishing onboarding is SAVED, so it never shows again', async () => {
    await act(async () => useSettingsStore.getState().setHasOnboarded(true));
    const saved = JSON.parse(mockData.get('settings') ?? '{}');
    expect(saved.state.hasOnboarded).toBe(true);
  });
});

describe('useSettingsHydrated', () => {
  it('becomes true once the saved settings are loaded, with their values', async () => {
    mockData.set('settings', JSON.stringify({ state: { hasOnboarded: true }, version: 0 }));
    const { result } = await renderHook(() => useSettingsHydrated());

    await act(async () => {
      await useSettingsStore.persist.rehydrate(); // what happens on app start
    });

    expect(result.current).toBe(true);
    expect(useSettingsStore.getState().hasOnboarded).toBe(true);
  });
});

describe('onboarding slides', () => {
  it('three cards, each with a character, a title and a text', () => {
    expect(SLIDES).toHaveLength(3);
    for (const slide of SLIDES) {
      expect(slide.character).toBeTruthy();
      expect(slide.title.length).toBeGreaterThan(0);
      expect(slide.text.length).toBeGreaterThan(0);
    }
  });
});
