import { create } from 'zustand';

import { DEFAULT_TIMEOUT_MS } from '@/features/http/sendRequest';

// App-wide preferences. (Saved to the phone's storage in Phase 4; for now they reset on reload.)

export const TIMEOUT_OPTIONS_MS = [10_000, 30_000, 60_000] as const;

type SettingsState = {
  timeoutMs: number;
  setTimeoutMs: (timeoutMs: number) => void;
};

export const useSettingsStore = create<SettingsState>()((set) => ({
  timeoutMs: DEFAULT_TIMEOUT_MS,
  setTimeoutMs: (timeoutMs) => set({ timeoutMs }),
}));
