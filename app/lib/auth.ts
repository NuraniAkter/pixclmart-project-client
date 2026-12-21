import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient, type MongoClientOptions } from "mongodb";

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

// Serverless-friendly pool: small pool, idle connections released quickly,
// and bounded connect/selection timeouts so a dead instance fails fast.
const mongoOptions: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 0,
  maxIdleTimeMS: 30_000,
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
};

function createAuth() {
  const client = new MongoClient(process.env.MONGO_URI as string, mongoOptions);
  const db = client.db();
  const auth = betterAuth({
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
  return { auth, client };
}

type AuthInstance = ReturnType<typeof createAuth>;

let cached: AuthInstance | null = null;
let pending: Promise<AuthInstance> | null = null;

/**
 * On Vercel, a warm serverless instance can keep this module alive after a
 * MongoDB connection attempt fails. The driver closes that client's topology
 * permanently, so later requests in the same instance would fail with
 * MongoTopologyClosedError. Detect a dead client and rebuild it on demand.
 */
function isClientBroken(client: MongoClient): boolean {
  const internal = client as unknown as {
    s?: { hasBeenClosed?: boolean };
    topology?: { isDestroyed?: () => boolean } | null;
  };
  if (internal.s?.hasBeenClosed) return true;
  if (internal.topology === null) return true;
  return Boolean(internal.topology?.isDestroyed?.());
}

async function createConnectedInstance(): Promise<AuthInstance> {
  const instance = createAuth();
  try {
    await instance.client.connect();
    return instance;
  } catch (error) {
    void instance.client.close().catch(() => undefined);
    throw error;
  }
}

/**
 * Returns the Better Auth instance backed by a live MongoDB connection.
 * Retries once with a brand-new client if the connection attempt fails.
 */
export function getAuth(): Promise<AuthInstance["auth"]> {
  if (cached && !isClientBroken(cached.client)) {
    return Promise.resolve(cached.auth);
  }
  if (cached) {
    const broken = cached;
    cached = null;
    void broken.client.close().catch(() => undefined);
  }
  if (!pending) {
    pending = (async () => {
      let lastError: unknown;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const instance = await createConnectedInstance();
          cached = instance;
          return instance;
        } catch (error) {
          lastError = error;
        }
      }
      throw lastError instanceof Error
        ? lastError
        : new Error("Unable to connect to MongoDB");
    })().finally(() => {
      pending = null;
    });
  }
  return pending.then((instance) => instance.auth);
}
