import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { getLocale } from "@/services/locale";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="relative mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-md text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="hidden sm:inline">{locale === "id" ? "Kembali ke beranda" : "Back to home"}</span>
            <span className="sm:hidden">{locale === "id" ? "Kembali" : "Back"}</span>
          </Link>

          <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <Logo className="[&_span]:hidden sm:[&_span]:inline" />
          </Link>

          <div className="flex items-center justify-end gap-2">
            <LanguageSwitcher />
            <ThemeToggle className="h-8 w-8" />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
