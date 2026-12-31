"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  DollarSign,
  Droplets,
  PlusCircle,
  Users,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import type { AnalyticsOverview, DonationRequest } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { DonationRequestTable } from "@/components/dashboard/DonationRequestTable";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";

export default function DashboardHomePage() {
  const { user, isLoading: authLoading } = useCurrentUser();
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const role = user?.role || "donor";
  const isAdminOrVolunteer = role === "admin" || role === "volunteer";

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (isAdminOrVolunteer) {
        const res = await api.analytics.getOverview();
        setAnalytics(res.data);
      } else {
        const res = await api.donationRequests.listMy({ page: 1, limit: 3 });
        setRecentRequests(res.data || []);
      }
    } catch {
      // Handled gracefully with empty states
    } finally {
      setLoading(false);
    }
  }, [user, isAdminOrVolunteer]);

  useEffect(() => {
    if (!authLoading && user) {
      loadData();
    }
  }, [authLoading, user, loadData]);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-3xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
            {role === "admin"
              ? "Admin Command Center"
              : role === "volunteer"
              ? "Volunteer Coordination Desk"
              : "Donor Dashboard"}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Welcome back, {user?.name || "Donor"}!
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isAdminOrVolunteer
              ? "Monitor nationwide donor growth, community funding, and blood donation requests."
              : "Manage your blood donation requests, update statuses, and stay ready to save lives."}
          </p>
        </div>

        <Link href="/dashboard/create-donation-request">
          <Button size="lg">
            <PlusCircle className="h-4 w-4" />
            Create Request
          </Button>
        </Link>
      </div>

      {/* Admin & Volunteer Stat Cards + Charts */}
      {isAdminOrVolunteer ? (
        <>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                <Users className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Total Users (Donors)
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {loading ? "—" : analytics?.totalDonors ?? 0}
                </p>
                <p className="text-xs text-slate-400">
                  {analytics?.totalUsers ?? 0} total registered accounts
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <DollarSign className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Total Funding
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {loading ? "—" : formatCurrency(analytics?.totalFunding ?? 0)}
                </p>
                <p className="text-xs text-slate-400">
                  {analytics?.totalTransactions ?? 0} verified Stripe contributions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                <Droplets className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Total Blood Donation Requests
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {loading ? "—" : analytics?.totalDonationRequests ?? 0}
                </p>
                <p className="text-xs text-slate-400">
                  Across all districts and statuses
                </p>
              </div>
            </div>
          </div>

          {analytics && <AnalyticsCharts analytics={analytics} />}
        </>
      ) : (
        /* Donor Recent 3 Donation Requests — Hidden if donor has made 0 requests */
        !loading &&
        recentRequests.length > 0 && (
          <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Your Recent Blood Donation Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Showing your latest {recentRequests.length} request(s)
                </p>
              </div>
              <Link href="/dashboard/my-donation-requests">
                <Button variant="outline" size="md">
                  View My All Request
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <DonationRequestTable
              requests={recentRequests}
              role="donor"
              onUpdated={loadData}
            />

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-center sm:text-right">
              <Link href="/dashboard/my-donation-requests">
                <Button variant="primary" size="md">
                  View My All Request
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
}
