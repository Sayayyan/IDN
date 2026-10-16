import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CultureBridge — Explore Beyond Borders",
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
    title: "CultureBridge — Explore Beyond Borders",
    description:
      "Learn the language. Understand the culture. Connect with the world.",
    type: "website",
    siteName: "CultureBridge",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('culturebridge-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg font-sans">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
