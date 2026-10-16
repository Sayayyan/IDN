import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { TOKEN_COOKIE } from "@/services/server";

/**
 * Authenticated BFF proxy for learner progress + quiz actions.
 *
 * The browser never holds a bearer token, so every server-authoritative
 * mutation (lesson completion, quiz attempt, quiz submit) is forwarded
 * through this handler using the httpOnly session cookie.
 */
async function proxy(
  request: NextRequest,
  method: "POST",
  path: string
): Promise<NextResponse> {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { message: "Your session has expired. Please log in again." },
      { status: 401 }
    );
  }

  const body =
    method === "POST" ? await request.json().catch(() => undefined) : undefined;

  let apiResponse: Response;
  try {
    apiResponse = await fetch(`${apiConfig.baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "Learning service is unavailable. Please make sure the backend and database are running, then try again.",
      },
      { status: 503 }
    );
  }

  const data = await apiResponse.json().catch(() => ({}));
  return NextResponse.json(data, { status: apiResponse.status });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  const segments = action ?? [];

  if (segments[0] === "lessons" && segments[2] === "complete" && segments[1]) {
    return proxy(request, "POST", `/lessons/${segments[1]}/complete`);
  }

  if (segments[0] === "quizzes" && segments[2] === "attempts" && segments[1]) {
    return proxy(request, "POST", `/quizzes/${segments[1]}/attempts`);
  }

  if (
    segments[0] === "quiz-attempts" &&
    segments[2] === "submit" &&
    segments[1]
  ) {
    return proxy(request, "POST", `/quizzes/attempts/${segments[1]}/submit`);
  }

  return NextResponse.json({ message: "Not found." }, { status: 404 });
}
