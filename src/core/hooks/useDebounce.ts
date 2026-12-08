import { useEffect, useState } from 'react';

/**
 * Debounces a fast-changing value (search input) so queries fire only after
 * the user pauses typing.
 */
export function useDebounce<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
