import { requireServerAuth } from "@/lib/server-auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerAuth("/dashboard");
  return <DashboardShell>{children}</DashboardShell>;
}
