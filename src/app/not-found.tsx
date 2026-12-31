import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="text-sm font-extrabold tracking-widest text-rose-700 uppercase">
          404 Error
        </p>
        <h1 className="mt-2 text-4xl font-extrabold text-slate-900">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-7 flex items-center gap-3">
          <Link href="/">
            <Button size="lg">Back to Home</Button>
          </Link>
          <Link href="/donation-requests">
            <Button variant="outline" size="lg">
              View Blood Requests
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
