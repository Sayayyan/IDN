const publicApiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
const serverApiBaseUrl = process.env.API_INTERNAL_URL ?? publicApiBaseUrl;

export const siteConfig = {
  name: "CultureBridge",
  tagline: "Explore Beyond Borders",
  description:
    "Learn the language. Understand the culture. Connect with the world.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};

export const apiConfig = {
  // Server-side code (RSC + BFF route handlers) talks to Laravel directly via
  // API_INTERNAL_URL inside Docker, while the browser uses NEXT_PUBLIC_API_URL.
  baseUrl:
    typeof window === "undefined" ? serverApiBaseUrl : publicApiBaseUrl,
};

export const publicNav = [
  { label: "Explore", href: "/#cultures" },
  { label: "Culture Trail", href: "/#jejak-budaya" },
  { label: "About", href: "/#about" },
  { label: "Culture Simulation Demo", href: "/scenarios/1" },
] as const;

/** Primary authenticated navigation (order matches the app shell groups). */
export const userNav = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Continue Journey", href: "/continue" },
  { label: "My Learning", href: "/my-learning" },
  { label: "Explore", href: "/explore" },
  { label: "Culture Missions", href: "/cross-cultural" },
  { label: "Learning Materials", href: "/materials" },
  { label: "Practice", href: "/practice" },
  { label: "Review Center", href: "/review" },
  { label: "Culture Passport", href: "/passport" },
  { label: "Learning Progress", href: "/mastery" },
  { label: "Achievements", href: "/achievements" },
  { label: "Compare Cultures", href: "/compare" },
  { label: "Team Board", href: "/teams" },
] as const;

/** Secondary authenticated navigation (bottom of the sidebar / "More" menu). */
export const userFooterNav = [
  { label: "Profile", href: "/profile" },
] as const;

/**
 * Legacy paths kept as redirects so old links (e.g. from the landing footer)
 * keep working after the /my-learning + /passport rename.
 */
export const legacyRoutes = {
  journeys: "/journeys",
  culturalProgress: "/cultural-progress",
} as const;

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
      { label: "Scenarios", href: "/admin/scenarios" },
      { label: "Comparison", href: "/admin/comparison" },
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
