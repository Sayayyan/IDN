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
    { label: isId ? "Jejak Budaya" : "Culture Passport", href: "/passport" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <nav
        aria-label={isId ? "Navigasi utama" : "Main navigation"}
        className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <Link href="/" className="inline-flex min-h-11 shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <Logo className="gap-2.5 [&_svg]:h-9 [&_svg]:w-9 [&_span]:text-lg sm:[&_svg]:h-10 sm:[&_svg]:w-10 sm:[&_span]:text-xl" />
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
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

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <ThemeToggle className="h-8 w-8" />
          <Link href="/login" className="text-xs font-semibold text-foreground hover:text-primary">
            {isId ? "Masuk" : "Login"}
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {isId ? "Daftar" : "Sign up"}
          </Link>
        </div>

        <button
          type="button"
          aria-label={isId ? "Buka menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-surface px-5 py-4 shadow-lg lg:hidden">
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
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-4">
              <LanguageSwitcher />
              <ThemeToggle />
              <Link href="/login" className="px-3 text-sm font-semibold text-foreground">{isId ? "Masuk" : "Login"}</Link>
              <Link href="/register" className="ml-auto inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg">{isId ? "Daftar" : "Sign up"}</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
