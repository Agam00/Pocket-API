import { useEffect, useState } from 'react';

// Returns `value`, but only after it stopped changing for `delayMs`.
// Typing "users" fires 5 changes in a second; with a debounce we run ONE database query
// after the typing pauses, instead of 5.
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // A new keystroke runs this cleanup first, cancelling the previous timer.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
