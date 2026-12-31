"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Calendar, Clock, Droplets, MapPin } from "lucide-react";
import { api } from "@/lib/api-client";
import { BD_DISTRICTS } from "@/data/locations";
import { BLOOD_GROUPS, formatDate } from "@/lib/utils";
import type { DonationRequest, PaginationMeta } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";

export default function PublicDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [bloodGroup, setBloodGroup] = useState("all");
  const [district, setDistrict] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.donationRequests.listPublic({
        bloodGroup,
        district,
        page,
        limit: 9,
      });
      setRequests(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, district, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
              Urgent Appeals
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold text-slate-900">
              Pending Blood Donation Requests
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Browse active blood requests waiting for a donor. Click View to inspect full hospital details and confirm your donation.
            </p>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={bloodGroup}
              onChange={(e) => {
                setBloodGroup(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by blood group"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 outline-none focus:border-rose-600"
            >
              <option value="all">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>

            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by district"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 outline-none focus:border-rose-600"
            >
              <option value="all">All Districts</option>
              {BD_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <Droplets className="mx-auto h-10 w-10 text-rose-300" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              No Pending Requests Found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your blood group or district filters.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 capitalize">
                          {req.donationStatus}
                        </span>
                        <h2 className="mt-2 truncate text-lg font-bold text-slate-900">
                          {req.recipientName}
                        </h2>
                      </div>
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-base font-extrabold text-white shadow-xs">
                        {req.bloodGroup}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-rose-600" />
                        <span className="truncate">
                          {req.recipientUpazila}, {req.recipientDistrict}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{formatDate(req.donationDate)}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{req.donationTime}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link href={`/donation-requests/${req._id}`} className="block">
                      <Button variant="primary" size="md" className="w-full">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={setPage}
            />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
