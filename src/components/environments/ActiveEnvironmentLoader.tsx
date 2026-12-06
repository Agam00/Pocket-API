import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';

import { getEnvironment } from '@/features/environments/environmentsRepo';
import { loadSecrets } from '@/features/environments/secretsRepo';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';

// Renders nothing. Whenever the chosen environment id changes (or the app starts), it loads
// that environment (and its secrets) into the in-memory environmentStore.
export function ActiveEnvironmentLoader() {
  const db = useSQLiteContext();
  const activeId = useSettingsStore((state) => state.activeEnvironmentId);

  useEffect(() => {
    const { setActive } = useEnvironmentStore.getState();
    if (activeId === null) {
      setActive(null);
      return;
    }
    let active = true;
    // Plain variables from SQLite + secret ones from SecureStore, loaded in parallel.
    Promise.all([getEnvironment(db, activeId), loadSecrets(activeId).catch(() => [])])
      .then(([environment, secrets]) => {
        if (!active) return;
        setActive(environment, secrets);
        // It was deleted? Forget the stale id.
        if (!environment) useSettingsStore.getState().setActiveEnvironmentId(null);
      })
      .catch((error: unknown) => console.warn('Could not load environment', error));
    return () => {
      active = false;
    };
  }, [db, activeId]);

  return null;
}
