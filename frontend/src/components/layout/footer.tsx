import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="font-heading text-base font-semibold text-fg">{siteConfig.name}</p>
          <p className="max-w-xs text-sm text-text-muted">{siteConfig.description}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-2 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Platform</p>
            <Link href="/explore" className="text-sm text-text-muted hover:text-fg">Explore</Link>
            <Link href="/how-it-works" className="text-sm text-text-muted hover:text-fg">How It Works</Link>
            <Link href="/about" className="text-sm text-text-muted hover:text-fg">About</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Account</p>
            <Link href="/login" className="text-sm text-text-muted hover:text-fg">Login</Link>
            <Link href="/register" className="text-sm text-text-muted hover:text-fg">Get Started</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">Legal</p>
            <Link href="/privacy" className="text-sm text-text-muted hover:text-fg">Privacy</Link>
            <Link href="/terms" className="text-sm text-text-muted hover:text-fg">Terms</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-text-subtle sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {siteConfig.name}. MIT License.</p>
          <p>Built for cross-cultural understanding.</p>
        </div>
      </div>
    </footer>
  );
}
