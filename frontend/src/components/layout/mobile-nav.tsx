"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "./logout-button";
import { userNav, userFooterNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import {
  LayoutDashboardIcon,
  GlobeIcon,
  MapIcon,
  AwardIcon,
  UserIcon,
  SettingsIcon,
  MenuIcon,
  XIcon,
  type IconComponent,
} from "./sidebar-icons";

const bottomNav: Array<{ href: string; icon: IconComponent }> = [
  { href: "/dashboard", icon: LayoutDashboardIcon },
  { href: "/explore", icon: GlobeIcon },
  { href: "/my-learning", icon: MapIcon },
  { href: "/passport", icon: AwardIcon },
];

/**
 * Mobile bottom navigation. Fixed bar with the four primary destinations
 * plus a "More" sheet exposing account actions (Profile / Settings /
 * Achievements / Logout). Desktop (lg+) hides it entirely.
 */
export function MobileNav({ locked = false }: { locked?: boolean }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const moreRef = useRef<HTMLDivElement>(null);

  const labels: Record<string, string> = {
    Dashboard: isId ? "Dasbor" : "Dashboard",
    Explore: isId ? "Jelajah" : "Explore",
    "My Learning": isId ? "Belajar" : "Learn",
    "Cultural Progress": isId ? "Jejak" : "Passport",
    Achievements: isId ? "Pencapaian" : "Achievements",
    Profile: isId ? "Profil" : "Profile",
    Settings: isId ? "Pengaturan" : "Settings",
  };

  const isActive = (href: string) => pathname.startsWith(href);

  // Close the "More" sheet on Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const moreItems = [
    ...userNav.filter((i) => i.href === "/achievements"),
    ...userFooterNav,
  ];

  const lockLabel = isId
    ? "Selesaikan onboarding untuk membuka navigasi."
    : "Complete onboarding to unlock navigation.";

  return (
    <>
      {/* "More" sheet. */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label={isId ? "Menu lainnya" : "More menu"}>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-dark/60"
            onClick={() => setMoreOpen(false)}
          />
          <div
            ref={moreRef}
            className="absolute inset-x-3 bottom-20 rounded-xl border border-border bg-surface p-3 shadow-lg"
          >
            {locked ? (
              <p className="px-3 py-4 text-sm text-text-muted">{lockLabel}</p>
            ) : (
              <ul className="flex flex-col">
                {moreItems.map((item) => {
                  const Icon = item.href === "/achievements"
                    ? AwardIcon
                    : item.href === "/profile"
                      ? UserIcon
                      : SettingsIcon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive(item.href)
                            ? "bg-primary/10 text-primary"
                            : "text-text-muted hover:bg-surface-elevated hover:text-fg"
                        )}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                        {labels[item.label] ?? item.label}
                      </Link>
                    </li>
                  );
                })}
                <li className="border-t border-border pt-1">
                  <LogoutButton isId={isId} />
                </li>
              </ul>
            )}
          </div>
        </div>
      )}

      <nav
        aria-label={isId ? "Navigasi bawah" : "Bottom navigation"}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="grid grid-cols-5">
          {bottomNav.map(({ href, icon: Icon }) => {
            const active = isActive(href);
            const label = labels[userNav.find((n) => n.href === href)?.label ?? ""] ?? href;
            if (locked) {
              return (
                <li key={href}>
                  <span
                    aria-disabled="true"
                    className="flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium text-text-subtle/60"
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                    <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-transparent" />
                  </span>
                </li>
              );
            }
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                    active ? "text-primary" : "text-text-muted hover:text-fg"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                  <span
                    aria-hidden="true"
                    className={cn("h-0.5 w-4 rounded-full", active ? "bg-primary" : "bg-transparent")}
                  />
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className={cn(
                "flex min-h-[3.5rem] w-full flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                moreOpen ? "text-primary" : "text-text-muted hover:text-fg"
              )}
            >
              {moreOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
              {isId ? "Lainnya" : "More"}
              <span
                aria-hidden="true"
                className={cn("h-0.5 w-4 rounded-full", moreOpen ? "bg-primary" : "bg-transparent")}
              />
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
