import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getServerSession() {
  const reqHeaders = await headers();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await auth.api.getSession({
        headers: reqHeaders,
      });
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
