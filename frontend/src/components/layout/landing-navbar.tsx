"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useLocale } from "@/components/locale-provider";

/**
 * Masthead, not an app bar: the wordmark sits on the page's left margin, the
 * section index is optically centred, and the account pair closes on the right
 * gutter. A single hairline is the only separation, no blur, no shadow.
 */
export function LandingNavbar({ dashboardHref = null }: { dashboardHref?: string | null }) {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const isId = locale === "id";
  const links = [
    { label: isId ? "Jejak Budaya" : "Culture Trail", href: "/#jejak-budaya" },
    { label: isId ? "Budaya" : "Cultures", href: "/#cultures" },
    { label: isId ? "Fitur" : "Features", href: "/#features" },
    { label: isId ? "Tentang" : "About", href: "/#about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/95 backdrop-blur-[2px]">
      <nav
        aria-label={isId ? "Navigasi utama" : "Main navigation"}
        className="mx-auto grid min-h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Logo className="gap-2.5 [&_img]:h-9 [&_span]:text-[1.0625rem]" />
        </Link>

        <div className="hidden items-center gap-8 justify-self-center lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group relative whitespace-nowrap py-1 text-[0.8125rem] font-medium text-text-muted transition-colors hover:text-fg"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-200 group-hover:scale-x-100"
              />
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 justify-self-end lg:flex">
          <LanguageSwitcher />
          <ThemeToggle className="h-8 w-8 rounded-sm" />
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className="inline-flex min-h-9 items-center justify-center rounded-sm border border-fg bg-fg px-4 text-[0.8125rem] font-semibold text-bg transition-colors hover:bg-primary hover:border-primary hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2 text-[0.8125rem] font-semibold text-fg transition-colors hover:text-primary"
              >
                {isId ? "Masuk" : "Login"}
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-9 items-center justify-center rounded-sm border border-fg bg-fg px-4 text-[0.8125rem] font-semibold text-bg transition-colors hover:bg-primary hover:border-primary hover:text-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {isId ? "Daftar" : "Sign up"}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={isId ? "Buka menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center justify-self-end rounded-sm p-2 text-fg transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-surface px-5 py-4 shadow-[var(--shadow-md)] lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-border px-1 py-3 text-sm font-medium text-fg last:border-b-0 hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle className="h-8 w-8 rounded-sm" />
              </div>
              <div className="flex items-center gap-2">
                {dashboardHref ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-10 items-center justify-center rounded-sm border border-fg bg-fg px-4 text-sm font-semibold text-bg transition-colors hover:bg-primary hover:border-primary hover:text-primary-ink"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="inline-flex min-h-10 items-center justify-center rounded-sm border border-border px-4 text-sm font-semibold text-fg transition-colors hover:bg-surface-alt active:bg-surface-alt"
                    >
                      {isId ? "Masuk" : "Login"}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="inline-flex min-h-10 items-center justify-center rounded-sm border border-fg bg-fg px-4 text-sm font-semibold text-bg transition-colors hover:bg-primary hover:border-primary hover:text-primary-ink"
                    >
                      {isId ? "Daftar" : "Sign up"}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
