import { getAuth } from "@/app/lib/auth";

async function handler(request: Request) {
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
