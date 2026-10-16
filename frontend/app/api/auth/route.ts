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

  let apiRes: Response;
  try {
    apiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return setCorsHeaders(
      NextResponse.json(
        { message: "Authentication service is unavailable. Please make sure the backend and database are running, then try again." },
        { status: 503 }
      )
    );
  }

  const data = await apiRes.json().catch(() => ({}));

  if (!apiRes.ok) {
    if (apiRes.status >= 500) {
      return setCorsHeaders(
        NextResponse.json(
          { message: "Authentication service is temporarily unavailable. Please try again shortly." },
          { status: 503 }
        )
      );
    }

    return setCorsHeaders(
      NextResponse.json(data, { status: apiRes.status })
    );
  }

  if (typeof data.token !== "string" || data.token.length === 0) {
    return setCorsHeaders(
      NextResponse.json({ message: "The authentication service returned an invalid response." }, { status: 502 })
    );
  }

  const response = NextResponse.json({ data: data.data, message: data.message }, { status: apiRes.status });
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

/** GET /api/auth/me — resolve the signed-in user from the session cookie. */
export async function GET(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ data: null }, { status: 401 });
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
      return NextResponse.json({ data: null }, { status: apiRes.status });
    }
    const json = await apiRes.json();
    return setCorsHeaders(NextResponse.json({ data: json.data ?? null }));
  } catch {
    return NextResponse.json({ data: null }, { status: 503 });
  }
}
