"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "./logout-button";
import { userNav, userFooterNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export function UserSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const labels: Record<string, string> = {
    Dashboard: "Dashboard",
    Explore: isId ? "Jelajah" : "Explore",
    "My Journey": isId ? "Perjalanan Saya" : "My Journey",
    "Cultural Progress": isId ? "Jejak Budaya" : "Cultural Progress",
    Achievements: isId ? "Pencapaian" : "Achievements",
    Profile: isId ? "Profil" : "Profile",
    Settings: isId ? "Pengaturan" : "Settings",
  };

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label={isId ? "Buka sidebar" : "Open sidebar"}
        className="fixed left-4 top-20 z-30 inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-fg hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-dark/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label={isId ? "Tutup sidebar" : "Close sidebar"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg hover:bg-surface-elevated lg:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation — vertically centered, with hover background on each item. */}
        <nav
          className="flex flex-1 flex-col justify-center overflow-y-auto px-3 py-4"
          aria-label={isId ? "Navigasi pengguna" : "User navigation"}
        >
          <ul className="flex flex-col gap-1">
            {userNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isActive(item.href)
                      ? "bg-primary/10 text-primary"
                      : "text-text-muted hover:bg-surface-elevated hover:text-fg"
                  )}
                >
                  {labels[item.label] ?? item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom section: Profile & Settings, theme/language toggles, Logout. */}
        <div className="border-t border-border px-3 py-3">
          <ul className="flex flex-col gap-1">
            {userFooterNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isActive(item.href)
                      ? "bg-primary/10 text-primary"
                      : "text-text-muted hover:bg-surface-elevated hover:text-fg"
                  )}
                >
                  {labels[item.label] ?? item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex items-center justify-end gap-1 px-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>

          <div className="mt-2 border-t border-border pt-2">
            <LogoutButton isId={isId} />
          </div>
        </div>
      </aside>
    </>
  );
}
