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

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/Sayayyan/IDN",
    icon: "M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.71.11 2.51.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48A10.01 10.01 0 0 0 22 12c0-5.52-4.48-10-10-10z",
  },
  {
    label: "Website",
    href: "/",
    icon: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z",
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4">
              <Logo />
            </div>
            <p className="text-sm text-muted">{siteConfig.description}</p>
            <p className="mt-3 text-xs text-text-subtle">
              Built for cross-cultural understanding.
            </p>
            {/* Social icons */}
            <div className="mt-4 flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={social.icon} />
                  </svg>
                </a>
              ))}
            </div>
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
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <p>Made for learners, by learners.</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Dark bottom bar — only rendered on the landing page.
 * Black background to visually separate from the rest of the site.
 */
export function LandingBottomBar() {
  return (
    <div className="bg-black text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs sm:flex-row sm:px-6 lg:px-8">
        <p className="flex items-center gap-2">
          <span aria-hidden="true">🌍</span>
          CultureBridge — bridging cultures, one journey at a time.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
            Terms
          </Link>
          <span className="text-slate-700" aria-hidden="true">|</span>
          <span className="text-slate-500">© {new Date().getFullYear()} CultureBridge</span>
        </div>
      </div>
    </div>
  );
}
