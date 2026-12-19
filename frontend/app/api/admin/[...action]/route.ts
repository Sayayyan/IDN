import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { isSameOriginRequest, readJsonBody } from "@/lib/request-security";
import { TOKEN_COOKIE } from "@/services/server";

/**
 * Authenticated BFF proxy for the admin CMS.
 *
 * Forwards all method types to /api/admin/* using the httpOnly session
 * cookie, so the bearer token never leaves the server. Supports an optional
 * JSON body for POST/PUT/PATCH and query passthrough.
 */

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function badRequest(message: string, status = 400): NextResponse {
  return noStore(NextResponse.json({ message }, { status }));
}

/** Only plain path segments are allowed; ".." must never escape /admin. */
function adminPath(action: string[]): string | null {
  if (action.length === 0) {
    return null;
  }

  if (!action.every((segment) => /^[A-Za-z0-9_-]+$/.test(segment))) {
    return null;
  }

  return `/admin/${action.join("/")}`;
}

async function proxy(
  request: NextRequest,
  method: string,
  action: string[]
): Promise<NextResponse> {
  if (method !== "GET" && !isSameOriginRequest(request)) {
    return badRequest("Cross-site request blocked.", 403);
  }

  const path = adminPath(action);
  if (path === null) {
    return badRequest("Not found.", 404);
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return badRequest("Your session has expired. Please log in again.", 401);
  }

  const hasBody = ["POST", "PUT", "PATCH"].includes(method.toUpperCase());
  let body: unknown;

  if (hasBody) {
    const parsed = await readJsonBody(request);
    if (!parsed.ok) {
      return badRequest(
        parsed.reason === "too-large" ? "Request body is too large." : "Request body must be valid JSON.",
        parsed.reason === "too-large" ? 413 : 400
      );
    }
    body = parsed.value;
  }

  // Pass through query string (e.g. ?search=, ?journey_id=, ?days=).
  const qs = request.nextUrl.search;
  const url = `${apiConfig.baseUrl}${path}${qs}`;

  let apiResponse: Response;
  try {
    apiResponse = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: hasBody ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    return badRequest(
      "Admin service is unavailable. Please make sure the backend and database are running, then try again.",
      503
    );
  }

  if (apiResponse.status >= 500) {
    return badRequest("Admin service is temporarily unavailable. Please try again shortly.", 503);
  }

  if (apiResponse.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const data = await apiResponse.json().catch(() => ({}));
  return noStore(NextResponse.json(data, { status: apiResponse.status }));
}

const ALLOWED_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
type AllowedMethod = (typeof ALLOWED_METHODS)[number];

function isAllowed(method: string): method is AllowedMethod {
  return (ALLOWED_METHODS as readonly string[]).includes(method.toUpperCase());
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "GET", action ?? []);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "POST", action ?? []);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "PUT", action ?? []);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "PATCH", action ?? []);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  const method = request.method.toUpperCase();
  if (!isAllowed(method)) {
    return badRequest("Method not allowed.", 405);
  }
  return proxy(request, "DELETE", action ?? []);
}
