import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";

const TOKEN_COOKIE = "cb_auth_token";
const MAX_AGE = 60 * 60 * 24 * 30;

function setCorsHeaders(res: NextResponse) {
  res.headers.set("Access-Control-Allow-Credentials", "true");
  return res;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const action = request.nextUrl.searchParams.get("action") ?? "login";
  const url = action === "register"
    ? `${apiConfig.baseUrl}/auth/register`
    : `${apiConfig.baseUrl}/auth/login`;

  const apiRes = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });

  const data = await apiRes.json().catch(() => ({}));

  if (!apiRes.ok) {
    return setCorsHeaders(
      NextResponse.json(data, { status: apiRes.status })
    );
  }

  const response = NextResponse.json(data, { status: apiRes.status });
  response.cookies.set(TOKEN_COOKIE, data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return setCorsHeaders(response);
}

export async function DELETE() {
  const response = NextResponse.json({ message: "Logged out." });
  response.cookies.delete(TOKEN_COOKIE);
  return setCorsHeaders(response);
}
