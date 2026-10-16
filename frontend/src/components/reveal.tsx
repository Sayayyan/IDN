"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type CSSProperties, type RefObject } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms for sequential cards. */
  delay?: number;
  variant?: "up" | "left" | "right";
  as?: "div" | "li";
}

/**
 * Scroll-triggered reveal. Content stays visible without JS; once mounted,
 * an IntersectionObserver adds `data-inview` (styled in globals.css) the
 * first time the element enters the viewport. Honors prefers-reduced-motion
 * via CSS.
 */
export function Reveal({ children, className, delay = 0, variant = "up", as = "div" }: RevealProps) {
  const ref = useRef<HTMLDivElement | HTMLLIElement>(null);
  // Rendered without animation on the server / without JS so content is
  // never hidden when the observer cannot run.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // One-shot mount fallback when the API is unavailable (no render loop:
      // this effect never re-runs on state change).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reversible: show when scrolled into view, hide again when the
          // user scrolls back up past it.
          setVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style: CSSProperties | undefined = delay > 0 ? { transitionDelay: `${delay}ms` } : undefined;
  const revealClass =
    mounted &&
    (variant === "left" ? "reveal reveal-left" : variant === "right" ? "reveal reveal-right" : "reveal reveal-up");

  if (as === "li") {
    return (
      <li
        ref={ref as RefObject<HTMLLIElement>}
        style={style}
        data-inview={visible || undefined}
        className={cn(revealClass, className)}
      >
        {children}
      </li>
    );
  }

  return (
    <div
      ref={ref as RefObject<HTMLDivElement>}
      style={style}
      data-inview={visible || undefined}
      className={cn(revealClass, className)}
    >
      {children}
    </div>
  );
}
