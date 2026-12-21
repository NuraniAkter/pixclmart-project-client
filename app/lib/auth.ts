import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URI as string);
const db = client.db();

const baseURL =
  process.env.BETTER_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3000";

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ].filter(Boolean)
  )
);

export const auth = betterAuth({
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "Buyer",
        input: false,
      },
      status: {
        type: "string",
        defaultValue: "active",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = (ctx.body || {}) as { password?: unknown };
      const password = typeof body.password === "string" ? body.password : "";
      if (
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and contain at least one uppercase and one lowercase letter",
        });
      }
    }),
  },
  plugins: [jwt()],
  database: mongodbAdapter(db, {
    client,
  }),
});
