"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { publicNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";

export function PublicNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { locale } = useLocale();
  const isId = locale === "id";
  const navLabel: Record<string, string> = {
    Explore: isId ? "Jelajahi Budaya" : "Explore",
    "Culture Trail": isId ? "Jejak Budaya" : "Culture Trail",
    About: isId ? "Tentang" : "About",
    "Culture Simulation Demo": isId ? "Demo Simulasi Budaya" : "Culture Simulation Demo",
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <Logo />
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-6 lg:flex">
            {publicNav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active
                      ? "text-primary"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {navLabel[item.label] ?? item.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <ThemeToggle />
            <Link href="/login">
              <Button variant="outline" size="sm">
                {isId ? "Masuk" : "Login"}
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">{isId ? "Mulai" : "Get Started"}</Button>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isId ? "Buka atau tutup menu" : "Toggle menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            className="rounded-lg p-2 text-foreground hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
          >
            {isOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu */}
        <div
          id="mobile-nav"
          className="overflow-hidden transition-all duration-300 ease-in-out lg:hidden"
          style={{ maxHeight: isOpen ? "480px" : "0px", opacity: isOpen ? 1 : 0 }}
        >
          <div className="flex flex-col gap-1 pb-4 pt-2">
            {publicNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-alt hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {navLabel[item.label] ?? item.label}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            <div className="flex items-center justify-between px-3 py-1">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <Link href="/login" onClick={() => setIsOpen(false)}>
                <Button variant="outline" size="md" className="w-full">
                  {isId ? "Masuk" : "Login"}
                </Button>
              </Link>
              <Link href="/register" onClick={() => setIsOpen(false)}>
                <Button size="md" className="w-full">
                  {isId ? "Mulai" : "Get Started"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
