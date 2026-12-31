import { Suspense } from "react";
import { requireServerAuth } from "@/lib/server-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FundingClient } from "@/components/funding/FundingClient";

export default async function FundingPage() {
  await requireServerAuth("/funding");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="h-80 animate-pulse rounded-3xl bg-slate-100" />
          }
        >
          <FundingClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
