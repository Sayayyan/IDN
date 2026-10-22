"use client";

import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, toggle, mounted } = useTheme();
  const { locale } = useLocale();
  const isId = locale === "id";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={resolved === "dark"
        ? (isId ? "Gunakan mode terang" : "Switch to light mode")
        : (isId ? "Gunakan mode gelap" : "Switch to dark mode")}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-fg",
        "hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        className
      )}
    >
      {mounted ? (
        resolved === "dark" ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        )
      ) : (
        <span className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
