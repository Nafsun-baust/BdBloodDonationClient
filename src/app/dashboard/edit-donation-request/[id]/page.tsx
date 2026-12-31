"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { BD_DISTRICTS, getUpazilasByDistrict } from "@/data/locations";
import { BLOOD_GROUPS } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [requesterName, setRequesterName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  useEffect(() => {
    api.donationRequests
      .getById(id)
      .then((res) => {
        const d = res.data;
        setRequesterName(d.requesterName);
        setRequesterEmail(d.requesterEmail);
        setRecipientName(d.recipientName);
        setRecipientDistrict(d.recipientDistrict);
        setRecipientUpazila(d.recipientUpazila);
        setHospitalName(d.hospitalName);
        setFullAddress(d.fullAddress);
        setBloodGroup(d.bloodGroup);
        setDonationDate(d.donationDate);
        setDonationTime(d.donationTime);
        setRequestMessage(d.requestMessage);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load request");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const upazilas = getUpazilasByDistrict(recipientDistrict);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.donationRequests.update(id, {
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
      toast.success("Donation request updated successfully!");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update request");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/dashboard/my-donation-requests"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-rose-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Requests
      </Link>

      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Edit Blood Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update recipient details, schedule, or hospital information.
        </p>

        <form onSubmit={handleUpdate} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Requester Name (Read Only)
              </label>
              <input
                type="text"
                readOnly
                value={requesterName}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Requester Email (Read Only)
              </label>
              <input
                type="email"
                readOnly
                value={requesterEmail}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Recipient Name *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group *
              </label>
              <select
                required
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              >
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
                disabled={!recipientDistrict}
                value={recipientUpazila}
                onChange={(e) => setRecipientUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              >
                <option value="">Select upazila</option>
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
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Address Line *
              </label>
              <input
                type="text"
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Donation Date *
              </label>
              <input
                type="date"
                required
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
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-rose-600"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" size="lg" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Updating..." : "Update Donation Request"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
