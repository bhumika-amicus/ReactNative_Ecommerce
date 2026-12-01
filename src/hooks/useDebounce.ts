import { useEffect, useState } from 'react';

const DEFAULT_DEBOUNCE_DELAY_MS = 300;

export function useDebounce<T>(
  value: T,
  delayMs = DEFAULT_DEBOUNCE_DELAY_MS
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
