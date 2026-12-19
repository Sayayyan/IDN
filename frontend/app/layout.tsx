import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { LocaleProvider } from "@/components/locale-provider";
import { getLocale } from "@/services/locale";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono-stack",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CultureBridge | Explore Beyond Borders",
    template: "%s · CultureBridge",
  },
  description:
    "Learn the language. Understand the culture. Connect with the world. CultureBridge is an interactive cross-cultural learning platform for students and young people.",
  keywords: [
    "CultureBridge",
    "language learning",
    "cultural learning",
    "cross-cultural",
    "interactive scenarios",
    "cultural progress",
  ],
  authors: [{ name: "CultureBridge" }],
  openGraph: {
    title: "CultureBridge | Explore Beyond Borders",
    description:
      "Learn the language. Understand the culture. Connect with the world.",
    type: "website",
    siteName: "CultureBridge",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1eadd" },
    { media: "(prefers-color-scheme: dark)", color: "#14110e" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('culturebridge-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    var reading = JSON.parse(localStorage.getItem('culturebridge-reading-preferences') || '{}');
    document.documentElement.classList.toggle('larger-text', reading.largerText === true);
    document.documentElement.classList.toggle('reduce-motion', reading.reducedMotion === true);
    document.documentElement.classList.toggle('high-contrast', reading.highContrast === true);
  } catch (e) {}
})();
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${fraunces.variable} ${instrument.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg font-sans">
        <a href="#main-content" className="skip-link">
          {locale === "id" ? "Lewati ke konten" : "Skip to content"}
        </a>
        <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
