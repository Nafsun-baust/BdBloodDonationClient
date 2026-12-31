"use client";

import { useState } from "react";
import { Download, Mail, MapPin, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { BD_DISTRICTS, getUpazilasByDistrict } from "@/data/locations";
import { BLOOD_GROUPS } from "@/lib/utils";
import { downloadDonorsPdf } from "@/lib/pdf-export";
import type { UserProfile } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState<UserProfile[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const upazilas = getUpazilasByDistrict(district);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloodGroup && !district && !upazila) {
      toast.error("Please select at least a blood group or district to search");
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await api.donors.search({
        bloodGroup: bloodGroup || undefined,
        district: district || undefined,
        upazila: upazila || undefined,
      });
      setDonors(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Search failed");
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
            Donor Directory
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Search Verified Blood Donors
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select blood group, district, and upazila to find active donors near the hospital.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                District
              </label>
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setUpazila("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              >
                <option value="">All Districts</option>
                {BD_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upazila
              </label>
              <select
                disabled={!district}
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              >
                <option value="">
                  {district ? "All Upazilas" : "Select district first"}
                </option>
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            {hasSearched && donors.length > 0 && (
              <Button
                variant="outline"
                onClick={() =>
                  downloadDonorsPdf(donors, { bloodGroup, district, upazila })
                }
              >
                <Download className="h-4 w-4 text-rose-700" />
                Download PDF
              </Button>
            )}
            <Button type="submit" size="md" disabled={loading}>
              <Search className="h-4 w-4" />
              {loading ? "Searching..." : "Search Donors"}
            </Button>
          </div>
        </form>

        {/* Results Area — intentionally empty before user clicks Search */}
        {hasSearched && (
          <div className="mt-10">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Matching Active Donors ({donors.length})
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                  />
                ))}
              </div>
            ) : donors.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Users className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  No Donors Matched Your Criteria
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try widening your search by clearing the upazila or district filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {donors.map((donor) => (
                  <div
                    key={donor._id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-rose-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={
                            donor.avatar ||
                            `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                              donor.name
                            )}`
                          }
                          alt={donor.name}
                          className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-bold text-slate-900">
                            {donor.name}
                          </h3>
                          <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 capitalize">
                            Active {donor.role}
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-700 text-sm font-extrabold text-white">
                        {donor.bloodGroup || "—"}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                        <span className="truncate">
                          {donor.upazila}, {donor.district}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{donor.email}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
