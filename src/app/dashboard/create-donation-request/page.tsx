"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import { BD_DISTRICTS, getUpazilasByDistrict } from "@/data/locations";
import { BLOOD_GROUPS } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { user, isLoading } = useCurrentUser();

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upazilas = getUpazilasByDistrict(recipientDistrict);
  const isBlocked = user?.status === "blocked";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Your account is blocked and cannot create donation requests");
      return;
    }

    setSubmitting(true);
    try {
      await api.donationRequests.create({
        recipientName,
        recipientDistrict,
        recipientUpazila,
        hospitalName,
        fullAddress,
        bloodGroup,
        donationDate,
        donationTime,
        requestMessage,
      });
      toast.success("Blood donation request created successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create request");
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Create Blood Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Provide accurate recipient and hospital details so nearby donors can respond quickly.
        </p>

        {isBlocked && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Account Blocked</p>
              <p className="mt-0.5 text-xs">
                Your account has been restricted by an administrator. Blocked users cannot create new blood donation requests.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Requester Name (Read Only)
              </label>
              <input
                type="text"
                readOnly
                value={user?.name || ""}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Requester Email (Read Only)
              </label>
              <input
                type="email"
                readOnly
                value={user?.email || ""}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Recipient Name *
              </label>
              <input
                type="text"
                required
                disabled={isBlocked}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Patient full name"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group *
              </label>
              <select
                required
                disabled={isBlocked}
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Recipient District *
              </label>
              <select
                required
                disabled={isBlocked}
                value={recipientDistrict}
                onChange={(e) => {
                  setRecipientDistrict(e.target.value);
                  setRecipientUpazila("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              >
                <option value="">Select district</option>
                {BD_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Recipient Upazila *
              </label>
              <select
                required
                disabled={isBlocked || !recipientDistrict}
                value={recipientUpazila}
                onChange={(e) => setRecipientUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 focus:border-rose-600"
              >
                <option value="">
                  {recipientDistrict ? "Select upazila" : "Select district first"}
                </option>
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Hospital Name *
              </label>
              <input
                type="text"
                required
                disabled={isBlocked}
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g., Dhaka Medical College Hospital"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Address Line *
              </label>
              <input
                type="text"
                required
                disabled={isBlocked}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="e.g., Zahir Raihan Rd, Dhaka"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Donation Date *
              </label>
              <input
                type="date"
                required
                disabled={isBlocked}
                value={donationDate}
                onChange={(e) => setDonationDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Donation Time *
              </label>
              <input
                type="time"
                required
                disabled={isBlocked}
                value={donationTime}
                onChange={(e) => setDonationTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Request Message *
            </label>
            <textarea
              rows={4}
              required
              disabled={isBlocked}
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Explain why the patient needs blood, bags needed, ward/cabin details..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" size="lg" disabled={submitting || isBlocked}>
              <PlusCircle className="h-4 w-4" />
              {submitting ? "Submitting Request..." : "Request"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
