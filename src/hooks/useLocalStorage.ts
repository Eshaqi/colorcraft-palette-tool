import { useEffect, useRef, useState } from 'react';

/**
 * JSON-backed state. Invalid or corrupt stored data falls back to `initial`
 * instead of crashing. `parse` can validate/clean what was stored.
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  parse?: (raw: unknown) => T | null
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initial;
      const json: unknown = JSON.parse(raw);
      return parse ? (parse(json) ?? initial) : (json as T);
    } catch {
      return initial;
    }
  });

  const first = useRef(true);
  useEffect(() => {
    // Don't write on mount: it would create keys the user never touched.
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
