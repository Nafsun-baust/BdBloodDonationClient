"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Droplets,
  HeartHandshake,
  Mail,
  MapPin,
  MessageSquare,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import type { DonationRequest } from "@/types";
import { DONATION_STATUS_STYLES, cn, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function DonationDetailsClient({ id }: { id: string }) {
  const { user } = useCurrentUser();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.donationRequests.getById(id);
      setRequest(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load donation request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleConfirmDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirming(true);
    try {
      const res = await api.donationRequests.confirmDonate(id);
      setRequest(res.data);
      setModalOpen(false);
      toast.success(res.message || "Donation confirmed! Status is now In Progress.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not confirm donation");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-slate-100" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-slate-900">Request Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">{error || "Unable to find this donation request."}</p>
        <Link href="/donation-requests" className="mt-5 inline-block">
          <Button variant="outline">Back to Requests</Button>
        </Link>
      </div>
    );
  }

  const isPending = request.donationStatus === "pending";

  return (
    <div>
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-rose-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Blood Donation Requests
      </Link>

      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Top Banner */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  "rounded-full border px-3 py-0.5 text-xs font-bold capitalize",
                  DONATION_STATUS_STYLES[request.donationStatus]
                )}
              >
                {request.donationStatus}
              </span>
              <span className="text-xs text-slate-400">
                Posted {formatDate(request.createdAt)}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Recipient: {request.recipientName}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {request.hospitalName} · {request.recipientUpazila}, {request.recipientDistrict}
            </p>
          </div>
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-rose-700 text-white shadow-lg">
            <Droplets className="h-4 w-4 opacity-80" />
            <span className="text-lg font-extrabold leading-tight">
              {request.bloodGroup}
            </span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                <User className="h-3.5 w-3.5 text-rose-600" />
                Requester Information
              </p>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {request.requesterName}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {request.requesterEmail}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                <Building2 className="h-3.5 w-3.5 text-rose-600" />
                Hospital & Address
              </p>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {request.hospitalName}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">{request.fullAddress}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                <MapPin className="h-3.5 w-3.5 text-rose-600" />
                Recipient Location
              </p>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
                <Calendar className="h-3.5 w-3.5 text-rose-600" />
                Donation Schedule
              </p>
              <p className="mt-2 flex items-center gap-4 text-sm font-bold text-slate-900">
                <span>{formatDate(request.donationDate)}</span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  {request.donationTime}
                </span>
              </p>
            </div>
          </div>

          {/* Request Message */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-5">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <MessageSquare className="h-3.5 w-3.5 text-rose-600" />
              Request Message
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {request.requestMessage}
            </p>
          </div>

          {/* Assigned Donor Information (if inprogress/done) */}
          {request.donorName && (
            <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
              <p className="text-xs font-bold text-sky-700 uppercase">
                Confirmed Donor Information
              </p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {request.donorName}
              </p>
              <p className="text-xs text-slate-600">{request.donorEmail}</p>
            </div>
          )}

          {/* Donate CTA */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
            {isPending ? (
              <>
                <p className="text-sm text-slate-600">
                  Ready to help {request.recipientName}? Confirm below to mark this request as{" "}
                  <span className="font-semibold text-slate-900">in progress</span>.
                </p>
                <Button
                  size="lg"
                  onClick={() => setModalOpen(true)}
                  disabled={user?.status === "blocked"}
                >
                  <HeartHandshake className="h-4 w-4" />
                  Donate
                </Button>
              </>
            ) : (
              <p className="text-sm font-medium text-slate-600">
                This blood donation request is currently{" "}
                <span className="font-bold capitalize text-slate-900">
                  {request.donationStatus}
                </span>
                .
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Donate Confirmation Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm Blood Donation"
        description="Your donor details will be shared with the requester and the status will change to In Progress."
      >
        <form onSubmit={handleConfirmDonation} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Donor Name (Read Only)
            </label>
            <input
              type="text"
              readOnly
              value={user?.name || ""}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-700"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Donor Email (Read Only)
            </label>
            <input
              type="email"
              readOnly
              value={user?.email || ""}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-700"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={confirming}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={confirming}>
              {confirming ? "Confirming..." : "Confirm Donation"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
