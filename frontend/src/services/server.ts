import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiConfig } from "@/config/site";
import type { ApiResponse, User } from "@/types";

export const TOKEN_COOKIE = "cb_auth_token";

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(TOKEN_COOKIE)?.value ?? null;
}

/**
 * Resolve the currently authenticated user (or null) from the session cookie.
 * Used by server components and route guards.
 */
export async function getCurrentUser(): Promise<User | null> {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    const res = await fetch(`${apiConfig.baseUrl}/auth/me`, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<User>;
    return json.data ?? null;
  } catch {
    return null;
  }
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
  options: RequestInit = {}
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

  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<T>;
}
