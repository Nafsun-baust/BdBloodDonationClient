"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, LayoutDashboard, LogIn } from "lucide-react";
import { toast } from "sonner";
import { authClient, signIn } from "@/lib/auth-client";
import { clearCachedApiToken } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "/dashboard";
  const { user, isAuthenticated, isLoading } = useCurrentUser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter both email and password");
      return;
    }

    setSubmitting(true);
    try {
      clearCachedApiToken();
      const result = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        const msg =
          result.error.status && result.error.status >= 500
            ? "Temporary server connection error. Please click Login again."
            : result.error.message || "Invalid email or password";
        toast.error(msg);
        return;
      }

      // Warm up the signed JWT session cookie cache before navigating
      await authClient.getSession().catch(() => null);
      toast.success("Logged in successfully!");
      window.location.assign(redirectTo);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoading && isAuthenticated && user) {
    return (
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-xl sm:p-9">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <LayoutDashboard className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Already Signed In
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          You are signed in as{" "}
          <span className="font-bold text-slate-900">{user.name}</span> ({user.email}).
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Button
            size="lg"
            className="w-full"
            onClick={() => window.location.assign(redirectTo)}
          >
            Continue to {redirectTo === "/funding" ? "Funding" : "Dashboard"}
          </Button>
          <Link href="/">
            <Button variant="outline" size="lg" className="w-full">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
      <div className="text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
          <LogIn className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Welcome Back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Sign in to manage blood donation requests, donor profiles, and funding.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="donor@bdblooddonation.com"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? "Signing in..." : "Login"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don&apos;t have an account yet?{" "}
        <Link href="/register" className="font-bold text-rose-700 hover:underline">
          Register as a Donor
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <Suspense
          fallback={
            <div className="h-96 w-full max-w-md animate-pulse rounded-3xl bg-slate-200" />
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
