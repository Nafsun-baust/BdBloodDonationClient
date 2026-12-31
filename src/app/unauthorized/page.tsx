import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
          Access Restricted
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          You do not have permission to view this section. Please return to your authorized dashboard.
        </p>
        <div className="mt-7 flex items-center gap-3">
          <Link href="/dashboard">
            <Button size="lg">Go to Dashboard</Button>
          </Link>
          <Link href="/">
            <Button variant="outline" size="lg">
              Return Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
