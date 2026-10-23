"use client";

import { useLocale } from "@/components/locale-provider";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/locale";

/**
 * Two-state language control, cut like a book's index tabs: a ruled track, a
 * mono label per state, and the active tab filled with ink.
 */
export function LanguageSwitcher({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  const { locale, setLocale, isPending } = useLocale();
  const options: Array<{ value: Locale; label: string; longLabel: string }> = [
    { value: "id", label: "ID", longLabel: "Bahasa Indonesia" },
    { value: "en", label: "EN", longLabel: "English" },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-px rounded-sm border p-px",
        inverse ? "border-border bg-dark" : "border-border-strong bg-surface-alt",
        className
      )}
      aria-label={locale === "id" ? "Pilih bahasa" : "Choose language"}
    >
      {options.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={isPending}
            title={option.longLabel}
            aria-label={option.longLabel}
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
            className={cn(
              "relative inline-flex h-7 min-w-8 items-center justify-center rounded-[2px] px-2 font-mono text-[0.625rem] font-medium uppercase leading-none tracking-[0.12em] transition-colors",
              "after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-60",
              active
                ? inverse
                  ? "bg-surface text-fg shadow-xs"
                  : "bg-fg text-bg shadow-xs"
                : "text-text-muted hover:text-fg"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
