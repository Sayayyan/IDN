import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { TOKEN_COOKIE } from "@/services/server";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ message: "Your session has expired. Please log in again." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  let apiResponse: Response;
  try {
    apiResponse = await fetch(`${apiConfig.baseUrl}/me/onboarding`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return NextResponse.json(
      { message: "Profile service is unavailable. Please make sure the backend and database are running, then try again." },
      { status: 503 }
    );
  }

  const data = await apiResponse.json().catch(() => ({}));
  return NextResponse.json(data, { status: apiResponse.status });
}
