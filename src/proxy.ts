import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/server/auth";

/**
 * Protects every route except the public ones below (D19). The GitHub
 * webhook authenticates itself with its HMAC signature.
 */
const PUBLIC_PATHS = [
  "/login",
  "/robots.txt",
  "/api/health",
  "/api/webhooks/github",
];

/** D51: no page of the panel should end up in a search engine. */
function noIndex<T extends Response>(response: T): T {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function proxy(request: NextRequest) {
  return noIndex(await guard(request));
}

async function guard(request: NextRequest): Promise<Response> {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const secret = process.env.AUTH_SECRET;
  const user = secret
    ? await verifySessionToken(
        request.cookies.get(SESSION_COOKIE)?.value,
        secret,
      )
    : null;
  if (user) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", request.url));
}

// The last prefix is BotID's challenge script and endpoint (D51): Vercel
// serves them, and the login page needs them before there is a session.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|149e9513-01fa-4fb0-aad4-566afd725d1b).*)",
  ],
};
