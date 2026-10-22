import type { NextRequest } from "next/server";

/**
 * Reject browser requests whose Origin does not match this host.
 *
 * The session cookie is SameSite=Lax, but this is a second, explicit CSRF
 * boundary for the BFF mutation routes. Requests without an Origin header
 * (curl, server-to-server) are still allowed; they cannot ride a browser
 * cookie automatically.
 */
export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost ?? request.headers.get("host");
  if (!host) {
    return false;
  }

  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProto ?? request.nextUrl.protocol.replace(":", "");

  try {
    const parsed = new URL(origin);
    return parsed.host === host && parsed.protocol === `${protocol}:`;
  } catch {
    return false;
  }
}

const MAX_JSON_BYTES = 256 * 1024;

type JsonBodyResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: "too-large" | "invalid" };

/**
 * Read a JSON request body with a hard size limit. Route handlers do not
 * have the server-action body limit, so an unbounded `request.json()` can be
 * used to exhaust memory.
 */
export async function readJsonBody(request: NextRequest): Promise<JsonBodyResult> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_JSON_BYTES) {
    return { ok: false, reason: "too-large" };
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_JSON_BYTES) {
    return { ok: false, reason: "too-large" };
  }

  if (text.trim() === "") {
    return { ok: true, value: {} };
  }

  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
