"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Eye, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import type { DonationRequest, DonationStatus, UserRole } from "@/types";
import { DONATION_STATUS_STYLES, cn, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface DonationRequestTableProps {
  requests: DonationRequest[];
  role: UserRole;
  volunteerMode?: boolean;
  onUpdated: () => void;
}

export function DonationRequestTable({
  requests,
  role,
  volunteerMode = false,
  onUpdated,
}: DonationRequestTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const canEditOrDelete = !volunteerMode && (role === "donor" || role === "admin");

  const handleStatusChange = async (id: string, nextStatus: DonationStatus) => {
    setBusyId(id);
    try {
      const res = await api.donationRequests.updateStatus(id, nextStatus);
      toast.success(res.message || `Status updated to ${nextStatus}`);
      onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await api.donationRequests.remove(deleteTarget._id);
      toast.success("Donation request deleted");
      setDeleteTarget(null);
      onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete request");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-3 py-3">Recipient</th>
              <th className="px-3 py-3">Location</th>
              <th className="px-3 py-3">Date & Time</th>
              <th className="px-3 py-3">Group</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Donor Info</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {requests.map((req) => {
              const isBusy = busyId === req._id;
              return (
                <tr key={req._id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-3.5 font-semibold text-slate-900">
                    {req.recipientName}
                  </td>
                  <td className="px-3 py-3.5 text-slate-600">
                    {req.recipientDistrict}, {req.recipientUpazila}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-600">
                    <div className="font-medium text-slate-800">
                      {formatDate(req.donationDate)}
                    </div>
                    <div className="text-xs text-slate-500">{req.donationTime}</div>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="inline-flex h-7 min-w-[2.2rem] items-center justify-center rounded-lg bg-rose-50 px-2 text-xs font-extrabold text-rose-700">
                      {req.bloodGroup}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={cn(
                        "inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize",
                        DONATION_STATUS_STYLES[req.donationStatus]
                      )}
                    >
                      {req.donationStatus}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-xs text-slate-600">
                    {req.donationStatus === "inprogress" || req.donorName ? (
                      <div className="max-w-[150px] truncate">
                        <p className="truncate font-semibold text-slate-800">
                          {req.donorName || "—"}
                        </p>
                        <p className="truncate text-slate-500">{req.donorEmail || ""}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400">Not assigned</span>
                    )}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      {/* Done & Cancel buttons when status is inprogress */}
                      {req.donationStatus === "inprogress" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleStatusChange(req._id, "done")}
                            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Done
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleStatusChange(req._id, "canceled")}
                            className="border-rose-300 text-rose-700 hover:bg-rose-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        </>
                      )}

                      {/* Volunteer status selector (Volunteer can ONLY update status) */}
                      {volunteerMode && (
                        <select
                          aria-label="Update donation status"
                          disabled={isBusy}
                          value={req.donationStatus}
                          onChange={(e) =>
                            handleStatusChange(req._id, e.target.value as DonationStatus)
                          }
                          className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-700 outline-none focus:border-rose-600"
                        >
                          <option value="pending">Pending</option>
                          <option value="inprogress">In Progress</option>
                          <option value="done">Done</option>
                          <option value="canceled">Canceled</option>
                        </select>
                      )}

                      {/* View Details */}
                      <Link href={`/donation-requests/${req._id}`}>
                        <Button size="sm" variant="ghost" title="View Details">
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </Link>

                      {/* Edit & Delete (Donor/Admin only; strictly hidden for Volunteers) */}
                      {canEditOrDelete && (
                        <>
                          <Link href={`/dashboard/edit-donation-request/${req._id}`}>
                            <Button size="sm" variant="outline" title="Edit Request">
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(req)}
                            title="Delete Request"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Blood Donation Request"
        description={`Are you sure you want to delete the blood request for "${deleteTarget?.recipientName}"? This action cannot be undone.`}
      >
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={Boolean(busyId)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            disabled={Boolean(busyId)}
          >
            {busyId ? "Deleting..." : "Confirm Delete"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
