/**
 * Return a redirect target only when it is a same-origin absolute path.
 *
 * StartsWith("/") is not enough: browsers treat "/\evil.example" as a
 * protocol-relative URL, so a value like `/\evil.example` would navigate off
 * site. Encoded variants (%5C, %2F) are decoded and checked too.
 */
export function safeRedirectPath(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) {
    return null;
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  if (/[\\\u0000-\u001F\u007F]/.test(value)) {
    return null;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return null;
  }

  if (
    !decoded.startsWith("/") ||
    decoded.startsWith("//") ||
    /[\\\u0000-\u001F\u007F]/.test(decoded)
  ) {
    return null;
  }

  try {
    const base = "http://culturebridge.invalid";
    const resolved = new URL(value, base);
    if (resolved.origin !== base) {
      return null;
    }
  } catch {
    return null;
  }

  return value;
}
