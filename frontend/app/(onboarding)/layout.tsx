import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LogoutButton } from "@/components/layout/logout-button";
import { getLocale } from "@/services/locale";

/**
 * Focused onboarding shell (spec §30).
 * Intentionally does NOT use the authenticated dashboard sidebar —
 * onboarding shows only logo, progress content, and minimal actions.
 */
export default async function OnboardingLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const isId = locale === "id";

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle className="h-8 w-8" />
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 lg:py-12">
        {children}
        <div className="mt-10 flex justify-center">
          <LogoutButton isId={isId} />
        </div>
      </main>
    </div>
  );
}
