export const siteConfig = {
  name: "CultureBridge",
  tagline: "Explore Beyond Borders",
  description:
    "Learn the language. Understand the culture. Connect with the world.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};

export const apiConfig = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
};

export const publicNav = [
  { label: "Explore", href: "/#cultures" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Scenario Demo", href: "/scenarios/1" },
] as const;

export const userNav = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Explore", href: "/explore" },
  { label: "My Journey", href: "/journeys" },
  { label: "Cultural Progress", href: "/cultural-progress" },
  { label: "Achievements", href: "/achievements" },
] as const;

export const userFooterNav = [
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
] as const;

export const adminNav = [
  {
    section: "Overview",
    items: [{ label: "Dashboard", href: "/admin" }],
  },
  {
    section: "Content",
    items: [
      { label: "Countries", href: "/admin/countries" },
      { label: "Categories", href: "/admin/categories" },
      { label: "Journeys", href: "/admin/journeys" },
      { label: "Lessons", href: "/admin/lessons" },
      { label: "Expressions", href: "/admin/expressions" },
      { label: "Scenarios", href: "/admin/scenarios" },
      { label: "Quizzes", href: "/admin/quizzes" },
    ],
  },
  {
    section: "Gamification",
    items: [
      { label: "Achievements", href: "/admin/achievements" },
      { label: "XP Rules", href: "/admin/xp-rules" },
    ],
  },
  {
    section: "Management",
    items: [
      { label: "Users", href: "/admin/users" },
      { label: "Analytics", href: "/admin/analytics" },
    ],
  },
] as const;
