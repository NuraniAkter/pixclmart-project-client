import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Falls back to the current origin in the browser (works on any Vercel domain).
  baseURL: process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || undefined,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession, updateUser } = authClient;
