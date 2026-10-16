"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Count up from 0 to `end` with an ease-out cubic curve (SkillMatch-style).
 * Starts when `started` becomes true; honors prefers-reduced-motion by
 * jumping straight to the end value.
 */
export function useCountUp(end: number, duration = 1200, started = true): number {
  const [count, setCount] = useState(0);
  const frameRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!started) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // One-shot mount fallback for reduced motion (effect never re-runs on state change).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCount(end);
      return;
    }

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [end, duration, started]);

  return count;
}
