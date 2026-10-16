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

const navIcons: Record<string, IconComponent> = {
  "/dashboard": LayoutDashboardIcon,
  "/explore": GlobeIcon,
  "/my-learning": MapIcon,
  "/passport": AwardIcon,
  "/achievements": AwardIcon,
  "/profile": UserIcon,
  "/settings": SettingsIcon,
};

interface UserSidebarProps {
  /** When true, navigation is locked (e.g. onboarding not completed yet). */
  locked?: boolean;
}

export function UserSidebar({ locked = false }: UserSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const labels: Record<string, string> = {
    Dashboard: "Dashboard",
    Explore: isId ? "Jelajah" : "Explore",
    "My Learning": isId ? "Perjalanan Saya" : "My Learning",
    "Cultural Progress": isId ? "Jejak Budaya" : "Culture Passport",
    Achievements: isId ? "Pencapaian" : "Achievements",
    Profile: isId ? "Profil" : "Profile",
    Settings: isId ? "Pengaturan" : "Settings",
  };

  // Prefix matching so nested routes (e.g. /explore/japan) keep the parent active.
  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const renderItem = (href: string, label: string, onNavigate?: () => void) => {
    const Icon = navIcons[href];
    const active = isActive(href);
    if (locked) {
      return (
        <span
          aria-disabled="true"
          className="flex w-full cursor-not-allowed items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-text-subtle/60"
        >
          {Icon && <Icon className="h-[18px] w-[18px] shrink-0" />}
          {label}
        </span>
      );
    }
    return (
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          active
            ? "bg-primary/10 text-primary"
            : "text-text-muted hover:bg-surface-elevated hover:text-fg"
        )}
      >
        {/* Active indicator bar — works together with tint, not color alone. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-opacity",
            active ? "opacity-100" : "opacity-0"
          )}
        />
        {Icon && (
          <Icon
            className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "text-text-subtle group-hover:text-fg")}
          />
        )}
        {label}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile top bar trigger. */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label={isId ? "Buka menu navigasi" : "Open navigation menu"}
        aria-expanded={mobileOpen}
        className="fixed left-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-fg hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {/* Mobile drawer. */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-dark/60 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label={isId ? "Navigasi aplikasi" : "App navigation"}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label={isId ? "Tutup menu" : "Close menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-fg hover:bg-surface-elevated lg:hidden"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5"
          aria-label={isId ? "Navigasi utama" : "Main navigation"}
        >
          <ul className="flex flex-col gap-1">
            {userNav.slice(0, 3).map((item) => (
              <li key={item.href}>
                {renderItem(item.href, labels[item.label] ?? item.label, () => setMobileOpen(false))}
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-1">
            {userNav.slice(3).map((item) => (
              <li key={item.href}>
                {renderItem(item.href, labels[item.label] ?? item.label, () => setMobileOpen(false))}
              </li>
            ))}
          </ul>

          {locked && (
            <p
              role="status"
              className="mt-auto rounded-md border border-border bg-surface-alt px-3 py-2.5 text-xs leading-relaxed text-text-muted"
            >
              {isId
                ? "Selesaikan onboarding untuk membuka navigasi."
                : "Complete onboarding to unlock navigation."}
            </p>
          )}
        </nav>

        <div className="border-t border-border px-3 py-3">
          <nav aria-label={isId ? "Navigasi akun" : "Account navigation"}>
            <ul className="flex flex-col gap-1">
              {userFooterNav.map((item) => (
                <li key={item.href}>
                  {renderItem(item.href, labels[item.label] ?? item.label, () => setMobileOpen(false))}
                </li>
              ))}
            </ul>
          </nav>
          {!locked && (
            <>
              <div className="mt-3 flex items-center justify-end gap-1 px-1">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
              <div className="mt-2 border-t border-border pt-2">
                <LogoutButton isId={isId} />
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
