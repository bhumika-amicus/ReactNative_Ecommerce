import { useCallback, useEffect, useRef, useState } from 'react';

export const FEEDBACK_DURATION_MS = 1200;

/**
 * Tracks a temporary boolean state (such as inline "Added" button feedback)
 * that automatically resets after `durationMs`, handles rapid re-triggers,
 * and cleans up pending timers on unmount.
 */
export function useTransientFlag(durationMs: number = FEEDBACK_DURATION_MS) {
  const [active, setActive] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trigger = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setActive(true);
    timeoutRef.current = setTimeout(() => {
      setActive(false);
      timeoutRef.current = null;
    }, durationMs);
  }, [durationMs]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { active, trigger };
}
