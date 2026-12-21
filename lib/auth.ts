import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

// Re-use one Mongo client across hot reloads / serverless invocations
const globalForMongo = globalThis as unknown as { _wedplanMongo?: MongoClient };
const client =
  globalForMongo._wedplanMongo ??
  new MongoClient(
    (process.env.MONGODB_URI as string) || "mongodb://localhost:27017",
  );
globalForMongo._wedplanMongo = client;
const db = client.db(process.env.MONGODB_DB || "wedplan");

const PROTECTED_FIELDS = [
  "role",
  "isBlocked",
  "subscriptionPlan",
  "subscriptionExpiresAt",
];

export const auth = betterAuth({
  appName: "WedPlan",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),

  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },

  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),

  user: {
    additionalFields: {
      // "admin" can never be requested — see the create hook below
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      businessName: { type: "string", required: false, input: true },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(
          (ctx.body as { password?: string } | undefined)?.password ?? "",
        );
        if (
          password.length < 6 ||
          !/[a-z]/.test(password) ||
          !/[A-Z]/.test(password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters and include an uppercase and a lowercase letter",
          });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          // Public registration may only ever create vendors or customers.
          let role =
            (user as { role?: string }).role === "vendor"
              ? "vendor"
              : "customer";
          // Google sign-up cannot carry a body, so the role chosen on the sign-up page travels in a short-lived cookie.
          if (ctx?.path?.startsWith("/callback/")) {
            const cookie = ctx.request?.headers.get("cookie") ?? "";
            role = /(?:^|;\s*)wp_role=vendor(?:;|$)/.test(cookie)
              ? "vendor"
              : "customer";
          }
          return {
            data: { ...user, role, isBlocked: false, subscriptionPlan: "free" },
          };
        },
      },
      update: {
        // Users can never change their own role, blocked flag or subscription via profile updates
        before: async (data) => {
          const safe = { ...(data as Record<string, unknown>) };
          for (const key of PROTECTED_FIELDS) delete safe[key];
          return { data: safe };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await db
            .collection("user")
            .findOne({ _id: new ObjectId(session.userId) });
          if (user?.isBlocked)
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Contact support.",
            });
          return { data: session };
        },
      },
    },
  },

  plugins: [
    // Issues the JWT the Express API verifies through /api/auth/jwks
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: (user as { role?: string }).role,
        }),
      },
    }),
    nextCookies(),
  ],
});
