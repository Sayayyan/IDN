import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { secureCookiesEnabled } from "@/lib/cookie-security";
import { TOKEN_COOKIE } from "@/services/server";
import { safeRedirectPath } from "@/lib/safe-redirect";

const STATE_COOKIE = "cb_google_oauth_state";
const REDIRECT_COOKIE = "cb_google_oauth_redirect";
const AUTH_MAX_AGE = 60 * 60 * 24 * 30;
const OAUTH_MAX_AGE = 10 * 60;

const getBaseUrl = (request: Request) => {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  return `${proto}://${host}`;
};

function loginError(request: NextRequest, error: string) {
  return NextResponse.redirect(new URL(`/login?google_error=${error}`, getBaseUrl(request)));
}

function clearOAuthCookies(response: NextResponse) {
  response.cookies.delete(STATE_COOKIE);
  response.cookies.delete(REDIRECT_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");
  const providerError = request.nextUrl.searchParams.get("error");

  if (providerError) {
    return clearOAuthCookies(loginError(request, "cancelled"));
  }

  if (!code) {
    const state = crypto.randomUUID();
    const redirect = safeRedirectPath(request.nextUrl.searchParams.get("redirect"));

    let apiResponse: Response;
    try {
      apiResponse = await fetch(
        `${apiConfig.baseUrl}/auth/google/authorization-url?state=${encodeURIComponent(state)}`,
        { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(10_000) }
      );
    } catch {
      return loginError(request, "unavailable");
    }

    const payload = await apiResponse.json().catch(() => ({}));
    if (!apiResponse.ok || typeof payload.data?.url !== "string") {
      return loginError(request, apiResponse.status === 503 ? "not_configured" : "unavailable");
    }

    const response = NextResponse.redirect(payload.data.url);
    const cookieOptions = {
      httpOnly: true,
      secure: secureCookiesEnabled(),
      sameSite: "lax" as const,
      path: "/",
      maxAge: OAUTH_MAX_AGE,
    };
    response.cookies.set(STATE_COOKIE, state, cookieOptions);
    if (redirect) response.cookies.set(REDIRECT_COOKIE, redirect, cookieOptions);
    return response;
  }

  const expectedState = request.cookies.get(STATE_COOKIE)?.value;
  if (!returnedState || !expectedState || returnedState !== expectedState) {
    return clearOAuthCookies(loginError(request, "invalid_state"));
  }

  let apiResponse: Response;
  try {
    apiResponse = await fetch(`${apiConfig.baseUrl}/auth/google/callback`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ code }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return clearOAuthCookies(loginError(request, "unavailable"));
  }

  const payload = await apiResponse.json().catch(() => ({}));
  if (!apiResponse.ok || typeof payload.token !== "string") {
    return clearOAuthCookies(loginError(request, "failed"));
  }

  const user = payload.data;
  const requestedRedirect = safeRedirectPath(request.cookies.get(REDIRECT_COOKIE)?.value ?? null);
  const destination = user?.role === "admin"
    ? requestedRedirect ?? "/admin"
    : !user?.profile?.onboardingCompleted
      ? "/onboarding"
      : requestedRedirect ?? "/dashboard";
  const response = NextResponse.redirect(new URL(destination, getBaseUrl(request)));
  response.cookies.set(TOKEN_COOKIE, payload.token, {
    httpOnly: true,
    secure: secureCookiesEnabled(),
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_MAX_AGE,
  });
  return clearOAuthCookies(response);
}
