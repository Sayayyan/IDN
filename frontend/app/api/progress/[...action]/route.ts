import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/config/site";
import { isSameOriginRequest, readJsonBody } from "@/lib/request-security";
import { TOKEN_COOKIE } from "@/services/server";
import { LOCALE_COOKIE, normalizeLocale } from "@/lib/locale";

/**
 * Authenticated BFF proxy for learner progress + quiz actions.
 *
 * The browser never holds a bearer token, so every server-authoritative
 * mutation (lesson completion, quiz attempt, quiz submit) is forwarded
 * through this handler using the httpOnly session cookie.
 */
function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function badRequest(message: string, status = 400): NextResponse {
  return noStore(NextResponse.json({ message }, { status }));
}

async function proxy(
  request: NextRequest,
  method: "POST" | "DELETE",
  path: string
): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return badRequest("Cross-site request blocked.", 403);
  }

  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return badRequest("Your session has expired. Please log in again.", 401);
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) {
    return badRequest(
      parsed.reason === "too-large" ? "Request body is too large." : "Request body must be valid JSON.",
      parsed.reason === "too-large" ? 413 : 400
    );
  }
  const body = parsed.value;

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
    return badRequest(
      "The learning service is unavailable right now. Please try again in a moment.",
      503
    );
  }

  if (apiResponse.status >= 500) {
    return badRequest("Learning service is temporarily unavailable. Please try again shortly.", 503);
  }

  const data = await apiResponse.json().catch(() => ({}));
  return noStore(NextResponse.json(data, { status: apiResponse.status }));
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  const segments = action ?? [];

  if (
    segments.length === 3 && segments[0] === "scenarios" &&
    /^\d+$/.test(segments[1]) && segments[2] === "attempts"
  ) {
    return proxy(request, "POST", `/scenarios/${segments[1]}/attempts`);
  }

  if (
    segments.length === 4 && segments[0] === "scenarios" &&
    segments[1] === "attempts" && /^\d+$/.test(segments[2]) &&
    segments[3] === "choices"
  ) {
    return proxy(request, "POST", `/scenarios/attempts/${segments[2]}/choices`);
  }

  if (
    segments.length === 4 && segments[0] === "materials" &&
    /^\d+$/.test(segments[1]) && segments[2] === "checks" &&
    /^\d+$/.test(segments[3])
  ) {
    return proxy(request, "POST", `/materials/${segments[1]}/checks/${segments[3]}`);
  }

  if (
    segments.length === 3 && segments[0] === "materials" &&
    /^\d+$/.test(segments[1]) && ["start", "complete"].includes(segments[2])
  ) {
    return proxy(request, "POST", `/materials/${segments[1]}/${segments[2]}`);
  }

  if (
    segments.length === 3 && segments[0] === "practices" &&
    /^\d+$/.test(segments[1]) && segments[2] === "attempts"
  ) {
    return proxy(request, "POST", `/practices/${segments[1]}/attempts`);
  }

  if (
    segments.length === 4 && segments[0] === "journeys" &&
    /^\d+$/.test(segments[1]) && segments[2] === "practice" && segments[3] === "complete"
  ) {
    return proxy(request, "POST", `/journeys/${segments[1]}/practice/complete`);
  }

  if (
    segments.length === 3 && segments[0] === "cultures" &&
    /^\d+$/.test(segments[1]) && segments[2] === "start"
  ) {
    return proxy(request, "POST", `/cultures/${segments[1]}/start`);
  }

  if (segments.length === 3 && segments[0] === "lessons" && segments[2] === "complete" && /^\d+$/.test(segments[1])) {
    return proxy(request, "POST", `/lessons/${segments[1]}/complete`);
  }

  if (segments.length === 3 && segments[0] === "quizzes" && segments[2] === "attempts" && /^\d+$/.test(segments[1])) {
    return proxy(request, "POST", `/quizzes/${segments[1]}/attempts`);
  }

  if (
    segments.length === 3 && segments[0] === "quiz-attempts" &&
    segments[2] === "submit" &&
    /^\d+$/.test(segments[1])
  ) {
    return proxy(request, "POST", `/quizzes/attempts/${segments[1]}/submit`);
  }

  if (segments.length === 1 && segments[0] === "teams") {
    return proxy(request, "POST", "/teams");
  }

  if (segments.length === 3 && segments[0] === "teams" && /^\d+$/.test(segments[1]) && segments[2] === "join") {
    return proxy(request, "POST", `/teams/${segments[1]}/join`);
  }

  if (
    segments.length === 3 && segments[0] === "cross-cultural-challenges" &&
    /^[a-z0-9-]+$/.test(segments[1]) && segments[2] === "complete"
  ) {
    const locale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    return proxy(request, "POST", `/cross-cultural/${segments[1]}/complete?locale=${locale}`);
  }

  return badRequest("Not found.", 404);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> }
) {
  const { action } = await params;
  const segments = action ?? [];

  if (segments.length === 2 && segments[0] === "teams" && segments[1] === "membership") {
    return proxy(request, "DELETE", "/teams/membership");
  }

  if (segments.length === 2 && segments[0] === "cultures" && segments[1] === "active") {
    return proxy(request, "DELETE", "/cultures/active");
  }

  if (
    segments.length === 3 && segments[0] === "journeys" &&
    /^\d+$/.test(segments[1]) && segments[2] === "stop"
  ) {
    return proxy(request, "DELETE", `/journeys/${segments[1]}/stop`);
  }

  return badRequest("Not found.", 404);
}
