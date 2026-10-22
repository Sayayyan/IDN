"use client";

import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { ProfileMenuButton } from "./profile-menu-button";
import { useLocale } from "@/components/locale-provider";

interface AdminTopbarProps {
  name: string;
  email: string;
}

/**
 * Fixed top-right bar for the admin area: language, theme and the circular
 * profile menu, mirroring the learner top bar. Keeping the account controls
 * in this one corner means the sidebar holds only the brand and navigation,
 * so both areas behave the same way.
 */
export function AdminTopbar({ name, email }: AdminTopbarProps) {
  const { locale } = useLocale();
  const isId = locale === "id";

  return (
    <div className="fixed right-3 top-3 z-30 flex items-center gap-2 sm:right-6">
      <LanguageSwitcher className="bg-surface" />
      <ThemeToggle className="h-10 w-10 rounded-full border border-border bg-surface" />
      <ProfileMenuButton name={name} email={email} isId={isId} />
    </div>
  );
}
