import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";

/**
 * Focused onboarding shell — logo only, no app navigation.
 * The user should focus on completing onboarding, nothing else.
 */
export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="flex h-16 items-center border-b border-border px-5 sm:px-8">
        <Link href="/" aria-label="CultureBridge">
          <Logo />
        </Link>
      </header>
      <main
        id="main-content"
        className="flex flex-1 items-start justify-center px-4 py-10 sm:py-16"
      >
        {children}
      </main>
    </div>
  );
}
