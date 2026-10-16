export const LOCALE_COOKIE = "cb_locale";

export type Locale = "id" | "en";

export function normalizeLocale(value?: string | null): Locale {
  return value === "en" ? "en" : "id";
}
