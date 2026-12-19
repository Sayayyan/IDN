"use client";

import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { ProfileMenuButton } from "./profile-menu-button";
import { useLocale } from "@/components/locale-provider";

interface AppTopbarProps {
  name: string;
  email: string;
  /** While locked (onboarding), only language/theme are offered. */
  locked?: boolean;
}

/**
 * Fixed top-right bar for desktop (lg+): language + theme toggles and the
 * circular profile menu. Mobile uses the navbar built into UserSidebar.
 */
export function AppTopbar({ name, email, locked = false }: AppTopbarProps) {
  const { locale } = useLocale();
  const isId = locale === "id";
  return (
    <div className="fixed right-4 top-3 z-30 hidden items-center gap-2 rounded-lg bg-bg/85 p-1 backdrop-blur-sm sm:right-6 lg:flex">
      <LanguageSwitcher className="bg-surface" />
      <ThemeToggle className="h-9 w-9 rounded-sm border border-border bg-surface" />
      {!locked && <ProfileMenuButton name={name} email={email} isId={isId} />}
    </div>
  );
}
