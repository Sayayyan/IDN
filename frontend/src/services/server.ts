import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiConfig } from "@/config/site";
import { ApiError } from "./api";
import type { ApiResponse, User } from "@/types";

export const TOKEN_COOKIE = "cb_auth_token";

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(TOKEN_COOKIE)?.value ?? null;
}

/**
 * Resolve the currently authenticated user (or null) from the session cookie.
 * Used by server components and route guards.
 * Returns null when there is no token or it is rejected (401);
 * throws on backend/network failures so error boundaries render
 * instead of misredirecting to login.
 */
export async function getCurrentUser(): Promise<User | null> {
  const token = await getAuthToken();
  if (!token) return null;

  const res = await fetch(`${apiConfig.baseUrl}/auth/me`, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Authentication service error ${res.status}`);
  const json = (await res.json()) as ApiResponse<User>;
  return json.data ?? null;
}

/**
 * Require a signed-in user: redirects to login only when the session
 * is missing or rejected. Backend failures throw to the error boundary.
 */
export async function requireUser(redirectTo = "/login"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

/**
 * Require an authenticated admin for a server component / route.
 * Redirects non-admins to their dashboard.
 */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }
  return user;
}

export async function serverFetch<T>(
  path: string,
  options: RequestInit = {},
  behavior: { throwOnForbidden?: boolean } = {}
): Promise<T | null> {
  const token = await getAuthToken();
  const res = await fetch(`${apiConfig.baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: options.cache ?? "no-store",
  });

  if (res.status === 401) return null;
  if (res.status === 403 && !behavior.throwOnForbidden) return null;
  if (!res.ok) throw new ApiError(`API error ${res.status}`, res.status);
  return res.json() as Promise<T>;
}
