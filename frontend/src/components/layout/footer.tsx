import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

const footerSections = [
  {
    title: "Platform",
    links: [
      { label: "Explore", href: "/#explore" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Scenario Demo", href: "/scenarios/1" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", href: "/login" },
      { label: "Get Started", href: "/register" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_2fr]">
          {/* Brand column */}
          <div className="flex flex-col gap-3">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-text-muted">
              {siteConfig.description}
            </p>
            <p className="text-xs text-text-subtle">
              Built for cross-cultural understanding.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {footerSections.map((section) => (
              <div key={section.title} className="flex flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
                  {section.title}
                </p>
                <ul className="flex flex-col gap-2">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-text-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-text-subtle sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.name}.</p>
          <p>Made for learners, by learners.</p>
        </div>
      </div>
    </footer>
  );
}
