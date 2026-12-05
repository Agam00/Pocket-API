import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';

import { getEnvironment } from '@/features/environments/environmentsRepo';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';

// Renders nothing. Whenever the chosen environment id changes (or the app starts), it loads
// that environment from the database into the in-memory environmentStore.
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
    getEnvironment(db, activeId)
      .then((environment) => {
        if (!active) return;
        setActive(environment);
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
