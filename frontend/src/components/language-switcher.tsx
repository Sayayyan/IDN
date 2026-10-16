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
            "rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors disabled:opacity-60",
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
