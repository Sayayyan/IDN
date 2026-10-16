import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { TOKEN_COOKIE } from "@/services/server";

/**
 * Authenticated BFF proxy for the admin CMS.
 *
 * Forwards all method types to /api/admin/* using the httpOnly session
 * cookie, so the bearer token never leaves the server. Supports an optional
 * JSON body for POST/PUT/PATCH and query passthrough.
 */
async function proxy(
  request: NextRequest,
  method: string,
  path: string
): Promise<NextResponse> {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Your session has expired. Please log in again." },
      { status: 401 }
    );
  }

  const hasBody = ["POST", "PUT", "PATCH"].includes(method.toUpperCase());
  const body = hasBody ? await request.json().catch(() => undefined) : undefined;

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
      body: hasBody && body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "Admin service is unavailable. Please make sure the backend and database are running, then try again.",
      },
      { status: 503 }
    );
  }

  if (apiResponse.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const data = await apiResponse.json().catch(() => ({}));
  return NextResponse.json(data, { status: apiResponse.status });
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
  return proxy(request, "GET", `/admin/${(action ?? []).join("/")}`);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "POST", `/admin/${(action ?? []).join("/")}`);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "PUT", `/admin/${(action ?? []).join("/")}`);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  return proxy(request, "PATCH", `/admin/${(action ?? []).join("/")}`);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  const method = request.method.toUpperCase();
  if (!isAllowed(method)) {
    return NextResponse.json({ message: "Method not allowed." }, { status: 405 });
  }
  return proxy(request, "DELETE", `/admin/${(action ?? []).join("/")}`);
}
