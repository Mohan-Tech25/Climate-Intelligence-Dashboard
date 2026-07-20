/**
 * Small local hook: animates a numeric value counting up from its
 * previous value to the new one whenever it changes. Used by the
 * summary cards to give live-refreshed numbers a "ticking telemetry"
 * feel instead of an abrupt swap.
 */
import { useEffect, useRef, useState } from 'react';

export default function useAnimatedNumber(target, decimals = 1, duration = 700) {
  const [value, setValue] = useState(target ?? 0);
  const fromRef = useRef(target ?? 0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (target === null || target === undefined || Number.isNaN(target)) return;
    const from = fromRef.current;
    const to = target;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value.toFixed(decimals);
}
