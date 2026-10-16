"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "./logout-button";
import { adminNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const sectionLabels: Record<string, string> = {
    Overview: isId ? "Ringkasan" : "Overview",
    Content: isId ? "Konten" : "Content",
    Gamification: isId ? "Gamifikasi" : "Gamification",
    Management: isId ? "Manajemen" : "Management",
  };
  const itemLabels: Record<string, string> = {
    Dashboard: isId ? "Dasbor" : "Dashboard",
    Countries: isId ? "Negara" : "Countries",
    Categories: isId ? "Kategori" : "Categories",
    Journeys: isId ? "Perjalanan" : "Journeys",
    Lessons: isId ? "Pelajaran" : "Lessons",
    Expressions: isId ? "Ekspresi" : "Expressions",
    Scenarios: isId ? "Skenario" : "Scenarios",
    Quizzes: isId ? "Kuis" : "Quizzes",
    Achievements: isId ? "Pencapaian" : "Achievements",
    "XP Rules": isId ? "Aturan XP" : "XP Rules",
    Users: isId ? "Pengguna" : "Users",
    Analytics: isId ? "Analitik" : "Analytics",
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href + "/") || pathname === href;

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label={isId ? "Buka sidebar admin" : "Open admin sidebar"}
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
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-border bg-surface transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Admin</span>
        </div>

        {/* Navigation — vertically centered, with hover background on each item. */}
        <nav
          className="flex flex-1 flex-col justify-center overflow-y-auto px-3 py-4"
          aria-label={isId ? "Navigasi admin" : "Admin navigation"}
        >
          {adminNav.map((section) => (
            <div key={section.section} className="mb-5 last:mb-0">
              <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-text-subtle">
                {sectionLabels[section.section] ?? section.section}
              </p>
              <ul className="flex flex-col gap-1">
                {section.items.map((item) => (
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
                      {itemLabels[item.label] ?? item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom section: theme/language toggles + Logout. */}
        <div className="border-t border-border px-3 py-3">
          <div className="mb-2 flex items-center justify-end gap-1 px-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <div className="border-t border-border pt-2">
            <LogoutButton isId={isId} />
          </div>
        </div>
      </aside>
    </>
  );
}
