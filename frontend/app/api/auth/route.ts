import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { secureCookiesEnabled } from "@/lib/cookie-security";
import { isSameOriginRequest, readJsonBody } from "@/lib/request-security";

const TOKEN_COOKIE = "cb_auth_token";
const MAX_AGE = 60 * 60 * 24 * 30;
const ACTIONS = new Set(["login", "register", "forgot", "reset"]);

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function unavailable(message: string, status = 503): NextResponse {
  return noStore(NextResponse.json({ message }, { status }));
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStore(
      NextResponse.json({ message: "Cross-site request blocked." }, { status: 403 })
    );
  }

  const action = request.nextUrl.searchParams.get("action") ?? "login";
  if (!ACTIONS.has(action)) {
    return noStore(NextResponse.json({ message: "Not found." }, { status: 404 }));
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) {
    return noStore(
      NextResponse.json(
        {
          message:
            parsed.reason === "too-large"
              ? "Request body is too large."
              : "Request body must be valid JSON.",
        },
        { status: parsed.reason === "too-large" ? 413 : 400 }
      )
    );
  }
  const body = parsed.value;

  // Password recovery never issues a session cookie, so it is forwarded
  // as-is and its body (including validation errors) is passed through.
  if (action === "forgot" || action === "reset") {
    const path = action === "forgot" ? "/auth/forgot-password" : "/auth/reset-password";
    try {
      const apiRes = await fetch(`${apiConfig.baseUrl}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
        cache: "no-store",
      });
      if (apiRes.status >= 500) {
        return unavailable("Authentication service is temporarily unavailable. Please try again shortly.");
      }
      const data = await apiRes.json().catch(() => ({}));
      return noStore(NextResponse.json(data, { status: apiRes.status }));
    } catch {
      return unavailable(
        "Authentication service is unavailable. Please make sure the backend and database are running, then try again."
      );
    }
  }

  const url = action === "register"
    ? `${apiConfig.baseUrl}/auth/register`
    : `${apiConfig.baseUrl}/auth/login`;

  let apiRes: Response;
  try {
    apiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return unavailable(
      "Authentication service is unavailable. Please make sure the backend and database are running, then try again."
    );
  }

  const data = await apiRes.json().catch(() => ({}));

  if (!apiRes.ok) {
    if (apiRes.status >= 500) {
      return unavailable("Authentication service is temporarily unavailable. Please try again shortly.");
    }

    return noStore(NextResponse.json(data, { status: apiRes.status }));
  }

  if (typeof data.token !== "string" || data.token.length === 0) {
    return unavailable("The authentication service returned an invalid response.", 502);
  }

  const response = NextResponse.json(
    { data: data.data, message: data.message },
    { status: apiRes.status }
  );
  response.cookies.set(TOKEN_COOKIE, data.token, {
    httpOnly: true,
    secure: secureCookiesEnabled(),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return noStore(response);
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStore(
      NextResponse.json({ message: "Cross-site request blocked." }, { status: 403 })
    );
  }

  // Revoke the server-side access token before dropping the cookie, so a
  // copied token cannot stay valid for the rest of its 30-day lifetime.
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (token) {
    try {
      await fetch(`${apiConfig.baseUrl}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      });
    } catch {
      // Clearing the browser cookie is still the safe local outcome.
    }
  }

  const response = NextResponse.json({ message: "Logged out." });
  response.cookies.delete(TOKEN_COOKIE);
  return noStore(response);
}

/** GET /api/auth/me, resolve the signed-in user from the session cookie. */
export async function GET(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return noStore(NextResponse.json({ data: null }, { status: 401 }));
  }

  try {
    const apiRes = await fetch(`${apiConfig.baseUrl}/auth/me`, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!apiRes.ok) {
      return noStore(NextResponse.json({ data: null }, { status: apiRes.status }));
    }
    const json = await apiRes.json();
    return noStore(NextResponse.json({ data: json.data ?? null }));
  } catch {
    return unavailable("Authentication service is unavailable.", 503);
  }
}
