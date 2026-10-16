"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "./logout-button";
import { UserIcon, SettingsIcon, XIcon } from "./sidebar-icons";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

interface AppTopbarProps {
  name: string;
  email: string;
  /** While locked (onboarding), only language/theme are offered. */
  locked?: boolean;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Fixed top-right bar: language + theme toggles and a circular profile
 * button with a dropdown (Profile / Settings / Logout).
 */
export function AppTopbar({ name, email, locked = false }: AppTopbarProps) {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the dropdown when navigating (derived during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  return (
    <div className="fixed right-4 top-3 z-30 flex items-center gap-2 sm:right-6">
      <LanguageSwitcher className="bg-surface" />
      <ThemeToggle className="h-9 w-9 rounded-full border border-border bg-surface" />

      {!locked && (
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-haspopup="menu"
            aria-label={isId ? "Menu akun" : "Account menu"}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
              open
                ? "border-primary bg-primary text-white"
                : "border-border bg-primary/10 text-primary hover:bg-primary/20"
            )}
          >
            {open ? <XIcon className="h-4 w-4" /> : initials(name) || <UserIcon className="h-4 w-4" />}
          </button>

          {open && (
            <div
              role="menu"
              aria-label={isId ? "Menu akun" : "Account menu"}
              className="absolute right-0 top-12 w-56 rounded-xl border border-border bg-surface p-2 shadow-lg"
            >
              <div className="border-b border-border px-3 pb-2.5 pt-1.5">
                <p className="truncate text-sm font-semibold text-fg">{name}</p>
                <p className="truncate text-xs text-text-muted">{email}</p>
              </div>
              <ul className="pt-1.5">
                <li>
                  <Link
                    role="menuitem"
                    href="/profile"
                    className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-fg"
                  >
                    <UserIcon className="h-4 w-4" />
                    {isId ? "Profil" : "Profile"}
                  </Link>
                </li>
                <li>
                  <Link
                    role="menuitem"
                    href="/settings"
                    className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-fg"
                  >
                    <SettingsIcon className="h-4 w-4" />
                    {isId ? "Pengaturan" : "Settings"}
                  </Link>
                </li>
                <li className="border-t border-border pt-1.5">
                  <LogoutButton isId={isId} />
                </li>
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
