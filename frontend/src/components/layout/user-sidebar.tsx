"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { LogoutButton } from "./logout-button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { ProfileMenuButton } from "./profile-menu-button";
import { PlayCircleIcon } from "@/components/ui/icons";
import { userNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import {
  LayoutDashboardIcon,
  GlobeIcon,
  MapIcon,
  AwardIcon,
  UserIcon,
  MenuIcon,
  XIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  TrendingUpIcon,
  RefreshIcon,
  ScaleIcon,
  TrophyIcon,
  TargetIcon,
  UsersIcon,
  type IconComponent,
} from "./sidebar-icons";

const navIcons: Record<string, IconComponent> = {
  "/dashboard": LayoutDashboardIcon,
  "/materials": BookOpenIcon,
  "/practice": ClipboardCheckIcon,
  "/explore": GlobeIcon,
  "/cross-cultural": TargetIcon,
  "/teams": UsersIcon,
  "/my-learning": MapIcon,
  "/continue": PlayCircleIcon,
  "/review": RefreshIcon,
  "/compare": ScaleIcon,
  "/mastery": TrendingUpIcon,
  "/passport": AwardIcon,
  "/achievements": TrophyIcon,
  "/profile": UserIcon,
};

interface UserSidebarProps {
  /** When true, navigation is locked (e.g. onboarding not completed yet). */
  locked?: boolean;
  /** Current user for the mobile profile menu. */
  name?: string;
  email?: string;
}

export function UserSidebar({ locked = false, name = "", email = "" }: UserSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    const drawer = drawerRef.current;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(drawer?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter(element => element.getClientRects().length > 0);
    const focusTimer = window.setTimeout(() => focusable()[0]?.focus(), 100);
    const containFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !drawer?.contains(event.target)) focusable()[0]?.focus();
    };
    document.addEventListener("focusin", containFocus);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("focusin", containFocus);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [mobileOpen]);
  const { locale } = useLocale();
  const isId = locale === "id";
  const labels: Record<string, string> = {
    Dashboard: isId ? "Beranda" : "Dashboard",
    "Learning Materials": isId ? "Bahan Belajar" : "Learning Materials",
    Practice: isId ? "Latihan" : "Practice",
    Explore: isId ? "Jelajahi Budaya" : "Explore",
    "Culture Missions": isId ? "Misi Budaya" : "Culture Missions",
    "Team Board": isId ? "Papan Tim" : "Team Board",
    "My Learning": isId ? "Perjalanan Saya" : "My Learning",
    "Continue Journey": isId ? "Lanjutkan Belajar" : "Continue Journey",
    "Review Center": isId ? "Ulasan Belajar" : "Review",
    "Compare Cultures": isId ? "Bandingkan Budaya" : "Compare Cultures",
    "Learning Progress": isId ? "Perkembangan Belajar" : "Learning Progress",
    "Culture Passport": isId ? "Paspor Budaya" : "Culture Passport",
    Achievements: isId ? "Pencapaian" : "Achievements",
    Profile: isId ? "Profil" : "Profile",
  };

  // Three short groups instead of one long list: what to do next, the practice
  // tools, then the record of what has been earned.
  const groupOf: Record<string, "learn" | "practice" | "progress"> = {
    "/dashboard": "learn",
    "/continue": "learn",
    "/my-learning": "learn",
    "/explore": "learn",
    "/cross-cultural": "learn",
    "/materials": "practice",
    "/practice": "practice",
    "/review": "practice",
    "/passport": "progress",
    "/mastery": "progress",
    "/achievements": "progress",
    "/compare": "progress",
    "/teams": "progress",
  };
  const sections = (
    [
      { key: "learn", label: isId ? "Belajar" : "Learn" },
      { key: "practice", label: isId ? "Materi & Latihan" : "Materials & practice" },
      { key: "progress", label: isId ? "Progres" : "Progress" },
    ] as const
  ).map((section) => ({
    ...section,
    items: userNav.filter((item) => groupOf[item.href] === section.key),
  }));

  // Prefix matching so nested routes (e.g. /explore/japan) keep the parent active.
  // The sidebar shortcuts also stay highlighted on their journey-specific pages.
  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/materials") {
      return pathname === "/materials" || /^\/journeys\/[^/]+\/materials(?:\/|$)/.test(pathname);
    }
    if (href === "/practice") {
      return pathname === "/practice" || /^\/journeys\/[^/]+\/practice(?:\/|$)/.test(pathname);
    }
    return pathname.startsWith(href);
  };

  // When a learner is already inside a journey, the shortcuts should open that
  // journey instead of the generic "latest journey" redirect.
  const journeySlug = pathname.match(/^\/journeys\/([^/]+)/)?.[1];
  const resolveHref = (href: string) => {
    if (!journeySlug) return href;
    if (href === "/materials") return `/journeys/${journeySlug}/materials`;
    if (href === "/practice") return `/journeys/${journeySlug}/practice`;
    return href;
  };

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
        href={resolveHref(href)}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group relative flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          active
            ? "bg-primary/[0.07] font-semibold text-primary"
            : "font-medium text-text-muted hover:bg-surface-alt hover:text-fg"
        )}
      >
        {/* Active indicator bar, works together with tint, not color alone. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-sm bg-primary transition-opacity",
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
      {/* Mobile top navbar: menu trigger + language/theme/avatar controls.
          Brand lives inside the drawer only. Desktop (lg+) hides it, the
          persistent sidebar takes over. */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 shadow-[var(--shadow-xs)] lg:hidden",
          locked && "pointer-events-none"
        )}
        aria-hidden={locked || undefined}
      >
        {!locked && (
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={isId ? "Buka menu navigasi" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center surface-paper rounded-md text-fg transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        )}
        {!locked && (
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle className="h-11 w-11 rounded-sm border border-border bg-surface" />
            <ProfileMenuButton name={name} email={email} isId={isId} />
          </div>
        )}
      </header>

      {/* Mobile drawer. */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#1c1813]/55 lg:hidden"
        />
      )}

      <aside
        ref={drawerRef}
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 lg:visible lg:translate-x-0",
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        )}
        aria-label={isId ? "Navigasi aplikasi" : "App navigation"}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => { setMobileOpen(false); triggerRef.current?.focus(); }}
            aria-label={isId ? "Tutup menu" : "Close menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-fg hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-6 pt-5"
          aria-label={isId ? "Navigasi utama" : "Main navigation"}
        >
          {sections.map((section) => (
            <div key={section.key}>
              <p className="px-3 pb-2 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-text-muted">
                {section.label}
              </p>
              <ul className="flex flex-col gap-1">
                {section.items.map((item) => (
                  <li key={item.href}>
                    {renderItem(item.href, labels[item.label] ?? item.label, () => setMobileOpen(false))}
                  </li>
                ))}
              </ul>
            </div>
          ))}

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

        {/* Bottom: account section. The profile lives in the circular avatar
            menu of the top bar (mobile navbar / AppTopbar), not here. */}
        {!locked && (
          <div className="shrink-0 border-t border-border bg-card px-3 py-3">
            <LogoutButton isId={isId} />
          </div>
        )}
      </aside>
    </>
  );
}
