"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Droplets, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import type { DonationRequest, PaginationMeta } from "@/types";
import { Pagination } from "@/components/ui/Pagination";
import { DonationRequestTable } from "@/components/dashboard/DonationRequestTable";
import { cn } from "@/lib/utils";

const STATUS_TABS = ["all", "pending", "inprogress", "done", "canceled"] as const;

export default function AllBloodDonationRequestsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useCurrentUser();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const isAuthorized = user?.role === "admin" || user?.role === "volunteer";
  const isVolunteer = user?.role === "volunteer";

  useEffect(() => {
    if (!authLoading && user && !isAuthorized) {
      router.replace("/unauthorized");
    }
  }, [authLoading, user, isAuthorized, router]);

  const loadRequests = useCallback(async () => {
    if (!isAuthorized) return;
    setLoading(true);
    try {
      const res = await api.donationRequests.listAll({
        status: statusFilter,
        search: search.trim() || undefined,
        page,
        limit: 8,
      });
      setRequests(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load donation requests");
    } finally {
      setLoading(false);
    }
  }, [isAuthorized, statusFilter, search, page]);

  useEffect(() => {
    if (!authLoading && isAuthorized) {
      loadRequests();
    }
  }, [authLoading, isAuthorized, loadRequests]);

  if (authLoading || (user && !isAuthorized)) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />;
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            All Blood Donation Requests
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isVolunteer
              ? "Volunteer view: filter all blood donation requests and update donation statuses."
              : "Admin view: manage, filter, edit, update status, or delete any blood donation request."}
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search recipient, hospital, district..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 outline-none sm:w-72 focus:border-rose-600"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setStatusFilter(tab);
              setPage(1);
            }}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition cursor-pointer",
              statusFilter === tab
                ? "border-rose-700 bg-rose-700 text-white shadow-xs"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            )}
          >
            {tab === "inprogress" ? "In Progress" : tab}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="p-14 text-center">
            <Droplets className="mx-auto h-10 w-10 text-rose-300" />
            <h2 className="mt-3 text-base font-bold text-slate-900">
              No Blood Donation Requests Found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try changing the status filter or search query.
            </p>
          </div>
        ) : (
          <>
            <DonationRequestTable
              requests={requests}
              role={user?.role || "volunteer"}
              volunteerMode={isVolunteer}
              onUpdated={loadRequests}
            />
            <div className="px-6 pb-5">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
