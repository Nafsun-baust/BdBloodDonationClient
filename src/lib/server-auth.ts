import { headers } from "next/headers";
import { redirect } from "next/navigation";

function getAppOrigin(reqHeaders: Headers): string {
  const host = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
  const proto = reqHeaders.get("x-forwarded-proto") || "https";
  if (host) {
    return `${host.includes("localhost") ? "http" : proto}://${host}`;
  }
  return (
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export async function getServerSession() {
  const reqHeaders = await headers();
  const cookieHeader = reqHeaders.get("cookie") || "";

  // Fast path: if no BetterAuth session cookie exists, user is unauthenticated
  if (!cookieHeader.includes("better-auth.session_token")) {
    return null;
  }

  const origin = getAppOrigin(reqHeaders);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${origin}/api/auth/get-session`, {
        method: "GET",
        headers: {
          cookie: cookieHeader,
        },
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.user) {
          return data;
        }
      }
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }

  return null;
}

export async function requireServerAuth(redirectPath = "/dashboard") {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/login?redirectTo=${encodeURIComponent(redirectPath)}`);
  }
  return session;
}
