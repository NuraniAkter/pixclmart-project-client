import { getAuth } from "@/app/lib/auth";

const SESSION_COOKIE_RE =
  /(?:^|;\s*)(?:__Secure-|__Host-)?better-auth\.session_token=/;

function hasSessionCookie(request: Request) {
  return SESSION_COOKIE_RE.test(request.headers.get("cookie") || "");
}

async function handler(request: Request) {
  const { pathname } = new URL(request.url);
  const isTokenRequest =
    request.method === "GET" && pathname.endsWith("/api/auth/token");
  const isSessionRequest =
    request.method === "GET" && pathname.endsWith("/api/auth/get-session");

  // Anonymous visitors should not trigger a MongoDB connection (or a noisy
  // 401 in the browser console) just to read the session / JWT.
  if (!hasSessionCookie(request)) {
    if (isTokenRequest) {
      return Response.json({ token: null });
    }
    if (isSessionRequest) {
      return Response.json(null);
    }
  }

  try {
    const auth = await getAuth();
    return await auth.handler(request);
  } catch (error) {
    console.error("Auth database connection failed", error);
    return Response.json(
      {
        message:
          "Authentication service is temporarily unavailable. Please try again.",
      },
      { status: 503 }
    );
  }
}

export {
  handler as DELETE,
  handler as GET,
  handler as PATCH,
  handler as POST,
  handler as PUT,
};
