"use client";

import { useEffect, useRef, useState } from "react";
import { useCountUp } from "@/hooks/use-count-up";
import { useLocale } from "@/components/locale-provider";

interface CountUpProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * Animated number that counts from 0 once scrolled into view.
 * Renders the final value without JS so content stays meaningful.
 */
export function CountUp({ end, duration = 1200, prefix = "", suffix = "", className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  const { locale } = useLocale();
  const count = useCountUp(Number.isFinite(end) ? end : 0, duration, started);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // One-shot mount fallback when the API is unavailable (no render loop).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const formatted = count.toLocaleString(locale === "id" ? "id-ID" : "en-US");

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
