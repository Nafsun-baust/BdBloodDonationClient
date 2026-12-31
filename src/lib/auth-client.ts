import type { AuthInstance } from "@/lib/auth";
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [jwtClient(), inferAdditionalFields<AuthInstance>()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
