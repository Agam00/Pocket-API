import { allowScreenCaptureAsync, preventScreenCaptureAsync } from 'expo-screen-capture';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { useSettingsStore } from '@/store/settingsStore';

// A named "key", so our protection never conflicts with any other use of the library.
export const SECRETS_CAPTURE_KEY = 'pocket-api-secrets';

// While the calling screen is FOCUSED (and the setting is on), screenshots, screen recordings,
// screen-sharing and the app-switcher preview show a black screen instead (Android FLAG_SECURE).
// useFocusEffect (not useEffect): a screen in a stack stays mounted underneath the next one,
// but it should only be protected while it's actually on screen.
export function useProtectSecrets(): void {
  const enabled = useSettingsStore((state) => state.protectSecrets);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      preventScreenCaptureAsync(SECRETS_CAPTURE_KEY).catch(() => {});
      return () => {
        allowScreenCaptureAsync(SECRETS_CAPTURE_KEY).catch(() => {});
      };
    }, [enabled]),
  );
}
