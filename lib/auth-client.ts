"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        businessName: { type: "string", required: false },
        isBlocked: { type: "boolean", required: false, input: false },
        subscriptionPlan: { type: "string", required: false, input: false },
      },
    }),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
