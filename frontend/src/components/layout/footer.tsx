import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";

const footerSections = [
  {
    title: "Explore",
    links: [
      { label: "Cultures", href: "/#explore" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Scenario Demo", href: "/scenarios/1" },
      { label: "Featured Journey", href: "/journeys/meeting-new-people-japan" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Japan", href: "/explore/japan" },
      { label: "South Korea", href: "/explore/south-korea" },
      { label: "Indonesia", href: "/explore/indonesia" },
      { label: "United Kingdom", href: "/explore/united-kingdom" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", href: "/login" },
      { label: "Get Started", href: "/register" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Culture Passport", href: "/passport" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Mission", href: "/#impact" },
      { label: "Features", href: "/#features" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4">
              <Logo />
            </div>
            <p className="text-sm text-muted">
              {siteConfig.description}
            </p>
            <p className="mt-3 text-xs text-text-subtle">
              Built for cross-cultural understanding.
            </p>
          </div>

          {/* Link columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="mb-3 font-semibold text-foreground">{section.title}</h4>
              <ul className="space-y-2 text-sm text-muted">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-text-subtle sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.name}.</p>
          <p>Made for learners, by learners.</p>
        </div>
      </div>
    </footer>
  );
}
