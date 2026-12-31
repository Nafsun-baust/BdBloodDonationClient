import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getServerSession() {
  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}

export async function requireServerAuth(redirectPath = "/dashboard") {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/login?redirectTo=${encodeURIComponent(redirectPath)}`);
  }
  return session;
}
