import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { useSyncExternalStore } from 'react';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_TIMEOUT_MS } from '@/features/http/sendRequest';

// App-wide preferences, saved on the phone so they survive closing the app.

export const TIMEOUT_OPTIONS_MS = [10_000, 30_000, 60_000] as const;

// 'system' = follow the phone's light/dark setting.
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

// Auto-delete history older than this many days. 0 = keep forever (still max 500 entries).
export const HISTORY_RETENTION_DAYS = [0, 90, 30, 7] as const;
export type HistoryRetentionDays = (typeof HISTORY_RETENTION_DAYS)[number];

type SettingsState = {
  timeoutMs: number;
  setTimeoutMs: (timeoutMs: number) => void;
  activeEnvironmentId: number | null; // which environment's {{variables}} are used
  setActiveEnvironmentId: (id: number | null) => void;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  historyRetentionDays: HistoryRetentionDays;
  setHistoryRetentionDays: (days: HistoryRetentionDays) => void;
  // Black out screenshots/recordings on screens that show secrets.
  protectSecrets: boolean;
  setProtectSecrets: (on: boolean) => void;
  // Saw the welcome cards (first launch only).
  hasOnboarded: boolean;
  setHasOnboarded: (done: boolean) => void;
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
      historyRetentionDays: 0,
      setHistoryRetentionDays: (historyRetentionDays) => set({ historyRetentionDays }),
      protectSecrets: true, // safe by default
      setProtectSecrets: (protectSecrets) => set({ protectSecrets }),
      hasOnboarded: false,
      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
    }),
    {
      name: 'settings', // the key in storage
      storage: createJSONStorage(() => Storage), // expo-sqlite's key-value store
      // Save data, not functions.
      partialize: (state) => ({
        timeoutMs: state.timeoutMs,
        activeEnvironmentId: state.activeEnvironmentId,
        themePreference: state.themePreference,
        historyRetentionDays: state.historyRetentionDays,
        protectSecrets: state.protectSecrets,
        hasOnboarded: state.hasOnboarded,
      }),
    },
  ),
);

// Saved settings load ASYNCHRONOUSLY ("hydration"): on the very first render the store still
// holds the defaults. Anything that decides WHERE to go (e.g. "show onboarding?") must wait
// for this to be true, or returning users would see a flash of the welcome screen.
export function useSettingsHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useSettingsStore.persist.onFinishHydration(onChange),
    () => useSettingsStore.persist.hasHydrated(),
  );
}
