"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLocale } from "@/components/locale-provider";

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const links = [
    { label: isId ? "Jelajah" : "Explore", href: "/#cultures" },
    { label: isId ? "Cara Kerja" : "How It Works", href: "/#how-it-works" },
    { label: isId ? "Perjalanan" : "Journey", href: "/#journey" },
    { label: isId ? "Jejak Budaya" : "Cultural Progress", href: "/cultural-progress" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-white/95 backdrop-blur-md dark:bg-[#0c1220]/95">
      <nav
        aria-label={isId ? "Navigasi utama" : "Main navigation"}
        className="mx-auto flex min-h-14 max-w-6xl items-center justify-between px-5 sm:px-8"
      >
        <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo className="[&_svg]:h-6 [&_svg]:w-6 [&_span]:text-sm" />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <ThemeToggle className="h-8 w-8" />
          <Link href="/login" className="text-xs font-semibold text-foreground hover:text-primary">
            {isId ? "Masuk" : "Login"}
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-[#111827] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary dark:bg-white dark:text-[#111827]"
          >
            {isId ? "Mulai" : "Get Started"}
          </Link>
        </div>

        <button
          type="button"
          aria-label={isId ? "Buka menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="rounded-md p-2 text-foreground md:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-white px-5 py-4 dark:bg-[#0c1220] md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-elevated hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex items-center gap-3 border-t border-border pt-4">
              <LanguageSwitcher />
              <ThemeToggle />
              <Link href="/login" className="px-3 text-sm font-semibold text-foreground">{isId ? "Masuk" : "Login"}</Link>
              <Link href="/register" className="ml-auto rounded-full bg-[#111827] px-5 py-2 text-sm font-semibold text-white">{isId ? "Mulai" : "Get Started"}</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
