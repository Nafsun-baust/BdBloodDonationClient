"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  DollarSign,
  HeartHandshake,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { FundingRecord, PaginationMeta } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";

const PRESET_AMOUNTS = [10, 25, 50, 100];

export function FundingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentParam = searchParams.get("payment");
  const sessionIdParam = searchParams.get("session_id");

  const [fundings, setFundings] = useState<FundingRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    totalFundingAmount: 0,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyBanner, setVerifyBanner] = useState<{
    type: "success" | "cancelled" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("25");
  const [creatingCheckout, setCreatingCheckout] = useState(false);

  const verifiedSessionRef = useRef<string | null>(null);

  const loadFundings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.funding.list({ page, limit: 10 });
      setFundings(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load fundings");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadFundings();
  }, [loadFundings]);

  // Verify Stripe Checkout Session server-side (no webhooks) without touching auth session
  useEffect(() => {
    if (paymentParam === "cancelled") {
      setVerifyBanner({
        type: "cancelled",
        text: "Payment was cancelled. You are still signed in and can retry anytime.",
      });
      router.replace("/funding");
      return;
    }

    if (
      paymentParam === "success" &&
      sessionIdParam &&
      verifiedSessionRef.current !== sessionIdParam
    ) {
      verifiedSessionRef.current = sessionIdParam;
      setVerifying(true);
      api.funding
        .verifySession(sessionIdParam)
        .then((res) => {
          setVerifyBanner({
            type: "success",
            text: `Thank you! Your funding of ${formatCurrency(
              res.data.funding.amount
            )} has been verified and recorded.`,
          });
          toast.success("Funding payment verified successfully!");
          loadFundings();
          router.replace("/funding");
        })
        .catch((err) => {
          setVerifyBanner({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Could not verify payment right now. Please refresh to retry.",
          });
        })
        .finally(() => {
          setVerifying(false);
        });
    }
  }, [paymentParam, sessionIdParam, loadFundings, router]);

  const handleGiveFund = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric < 1) {
      toast.error("Please enter a valid funding amount of at least $1");
      return;
    }

    setCreatingCheckout(true);
    try {
      const res = await api.funding.createCheckoutSession(numeric);
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        throw new Error("Stripe Checkout URL was not returned");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start Stripe Checkout");
      setCreatingCheckout(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold tracking-widest text-rose-700 uppercase">
            Community Support
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold text-slate-900">
            Organization Funding
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            Every contribution helps organize free blood donation camps, blood-grouping drives, and emergency donor transport across Bangladesh.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-left sm:text-right">
            <p className="text-[11px] font-bold text-rose-700 uppercase">
              Total Funds Raised
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {formatCurrency(meta.totalFundingAmount || 0)}
            </p>
          </div>
          <Button size="lg" onClick={() => setModalOpen(true)}>
            <HeartHandshake className="h-4 w-4" />
            Give Fund
          </Button>
        </div>
      </div>

      {/* Verification Status Banner */}
      {verifying && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sm font-medium text-sky-800">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
          Verifying your Stripe payment securely with the server...
        </div>
      )}

      {verifyBanner && !verifying && (
        <div
          className={
            verifyBanner.type === "success"
              ? "mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800"
              : verifyBanner.type === "cancelled"
              ? "mt-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-800"
              : "mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-800"
          }
        >
          {verifyBanner.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}
          <span>{verifyBanner.text}</span>
        </div>
      )}

      {/* Funding Table */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Verified Funding History
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-6 py-3.5">Contributor Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Fund Amount</th>
                <th className="px-6 py-3.5">Funding Date</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map((n) => (
                  <tr key={n}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-5 animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : fundings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No funding contributions recorded yet. Be the first to support!
                  </td>
                </tr>
              ) : (
                fundings.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {item.userName}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{item.userEmail}</td>
                    <td className="px-6 py-4 font-bold text-emerald-700">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(item.fundedAt)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                        <ShieldCheck className="h-3 w-3" />
                        {item.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 pb-5">
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Give Fund Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contribute to RoktoBondhu Fund"
        description="Payments are processed securely via Stripe Checkout and verified server-side."
      >
        <form onSubmit={handleGiveFund} className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {PRESET_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(String(val))}
                className={
                  Number(amount) === val
                    ? "rounded-xl border-2 border-rose-700 bg-rose-50 py-2 text-sm font-bold text-rose-700 cursor-pointer"
                    : "rounded-xl border border-slate-200 bg-white py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 cursor-pointer"
                }
              >
                ${val}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Custom Amount (USD)
            </label>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="1"
                max="100000"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-sm font-semibold text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={creatingCheckout}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={creatingCheckout}>
              <CreditCard className="h-4 w-4" />
              {creatingCheckout ? "Redirecting to Stripe..." : "Proceed to Stripe"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
