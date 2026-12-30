/**
 * Decide whether auth cookies get the Secure flag.
 *
 * - COOKIE_SECURE=true|false overrides everything at runtime.
 * - Otherwise HTTPS deployments (NEXT_PUBLIC_APP_URL starts with https://)
 *   use Secure cookies, while plain HTTP Docker/LAN setups still work.
 * - If APP_URL is not configured, fall back to the old production default.
 */
export function secureCookiesEnabled(): boolean {
  const override = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (override === "true" || override === "1") return true;
  if (override === "false" || override === "0") return false;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) return appUrl.startsWith("https://");

  return process.env.NODE_ENV === "production";
}
