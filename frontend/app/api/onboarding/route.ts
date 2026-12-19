import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { isSameOriginRequest, readJsonBody } from "@/lib/request-security";
import { TOKEN_COOKIE } from "@/services/server";

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStore(
      NextResponse.json({ message: "Cross-site request blocked." }, { status: 403 })
    );
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return noStore(
      NextResponse.json({ message: "Your session has expired. Please log in again." }, { status: 401 })
    );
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

  let apiResponse: Response;
  try {
    apiResponse = await fetch(`${apiConfig.baseUrl}/me/onboarding`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(parsed.value),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return noStore(
      NextResponse.json(
        {
          message:
            "Profile service is unavailable. Please make sure the backend and database are running, then try again.",
        },
        { status: 503 }
      )
    );
  }

  if (apiResponse.status >= 500) {
    return noStore(
      NextResponse.json(
        { message: "Profile service is temporarily unavailable. Please try again shortly." },
        { status: 503 }
      )
    );
  }

  const data = await apiResponse.json().catch(() => ({}));
  return noStore(NextResponse.json(data, { status: apiResponse.status }));
}
