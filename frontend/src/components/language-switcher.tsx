"use client";

import { useLocale } from "@/components/locale-provider";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/locale";

export function LanguageSwitcher({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  const { locale, setLocale, isPending } = useLocale();
  const options: Array<{ value: Locale; label: string; longLabel: string }> = [
    { value: "id", label: "ID", longLabel: "Bahasa Indonesia" },
    { value: "en", label: "EN", longLabel: "English" },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border p-0.5",
        inverse ? "border-slate-700 bg-slate-900" : "border-border bg-surface-elevated",
        className
      )}
      aria-label={locale === "id" ? "Pilih bahasa" : "Choose language"}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={isPending}
          title={option.longLabel}
          aria-label={option.longLabel}
          aria-pressed={locale === option.value}
          onClick={() => setLocale(option.value)}
          className={cn(
            // Compact visual pill; the pseudo-element keeps a 44px-tall touch
            // target without making the control look oversized.
            "relative inline-flex h-7 min-w-9 items-center justify-center rounded-full px-2 text-[10px] font-semibold leading-none tracking-wide transition-colors",
            "after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-60",
            locale === option.value
              ? inverse ? "bg-white text-black" : "bg-fg text-bg"
              : inverse ? "text-slate-400 hover:text-white" : "text-muted hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
