"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Droplets, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import type { DonationRequest, PaginationMeta } from "@/types";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { DonationRequestTable } from "@/components/dashboard/DonationRequestTable";
import { cn } from "@/lib/utils";

const STATUS_TABS = ["all", "pending", "inprogress", "done", "canceled"] as const;

export default function MyDonationRequestsPage() {
  const { user } = useCurrentUser();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.donationRequests.listMy({
        status: statusFilter,
        page,
        limit: 6,
      });
      setRequests(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load your requests");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Blood Donation Requests
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View, filter, update status, edit, or delete requests created by you.
          </p>
        </div>
        <Link href="/dashboard/create-donation-request">
          <Button size="md">
            <PlusCircle className="h-4 w-4" />
            New Request
          </Button>
        </Link>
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

      {/* Table Card */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="p-14 text-center">
            <Droplets className="mx-auto h-10 w-10 text-rose-300" />
            <h2 className="mt-3 text-base font-bold text-slate-900">
              No Donation Requests Found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {statusFilter === "all"
                ? "You have not created any blood donation request yet."
                : `No requests with status "${statusFilter}".`}
            </p>
            <Link href="/dashboard/create-donation-request" className="mt-5 inline-block">
              <Button>Create Donation Request</Button>
            </Link>
          </div>
        ) : (
          <>
            <DonationRequestTable
              requests={requests}
              role={user?.role === "admin" ? "admin" : "donor"}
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
