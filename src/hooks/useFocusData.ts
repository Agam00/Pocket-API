import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

// Loads data every time the screen comes into view, and tracks the async states.
// Used by History, Collections and the collection screen.
//
// `fetcher` must be stable (wrap it in useCallback), or it would reload on every render.
export function useFocusData<T>(fetcher: () => Promise<T>) {
  // null = still loading the first time.
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  // isActive() lets us ignore a result that arrives after the user already left the screen.
  const load = useCallback(
    (isActive: () => boolean = () => true) => {
      fetcher()
        .then((result) => {
          if (!isActive()) return;
          setData(result);
          setError(null);
        })
        .catch((err: unknown) => {
          if (isActive()) setError(err instanceof Error ? err.message : String(err));
        });
    },
    [fetcher],
  );

  // Screens in tabs/stacks stay mounted, so a plain useEffect would load only once.
  // useFocusEffect runs each time the screen is shown, so the data is always fresh.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      load(() => active);
      return () => {
        active = false;
      };
    }, [load]),
  );

  function reload() {
    setError(null);
    setData(null); // show the spinner again
    load();
  }

  // setData is returned too, so screens can update the list right after a delete
  // without waiting for a reload.
  return { data, setData, error, reload };
}
