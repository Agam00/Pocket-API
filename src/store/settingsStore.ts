import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_TIMEOUT_MS } from '@/features/http/sendRequest';

// App-wide preferences, saved on the phone so they survive closing the app.

export const TIMEOUT_OPTIONS_MS = [10_000, 30_000, 60_000] as const;

// 'system' = follow the phone's light/dark setting.
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

type SettingsState = {
  timeoutMs: number;
  setTimeoutMs: (timeoutMs: number) => void;
  activeEnvironmentId: number | null; // which environment's {{variables}} are used
  setActiveEnvironmentId: (id: number | null) => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
};

export const useSettingsStore = create<SettingsState>()(
  // persist() wraps the store: every change is written to storage, and on app start the
  // saved values are loaded back ("rehydrated").
  persist(
    (set) => ({
      timeoutMs: DEFAULT_TIMEOUT_MS,
      setTimeoutMs: (timeoutMs) => set({ timeoutMs }),
      activeEnvironmentId: null,
      setActiveEnvironmentId: (activeEnvironmentId) => set({ activeEnvironmentId }),
      themePreference: 'system',
      setThemePreference: (themePreference) => set({ themePreference }),
    }),
    {
      name: 'settings', // the key in storage
      storage: createJSONStorage(() => Storage), // expo-sqlite's key-value store
      // Save data, not functions.
      partialize: (state) => ({
        timeoutMs: state.timeoutMs,
        activeEnvironmentId: state.activeEnvironmentId,
        themePreference: state.themePreference,
      }),
    },
  ),
);
