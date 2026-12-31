"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MoreVertical,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import type { PaginationMeta, UserProfile, UserRole, UserStatus } from "@/types";
import { cn, USER_ROLE_STYLES, USER_STATUS_STYLES } from "@/lib/utils";
import { Pagination } from "@/components/ui/Pagination";

export default function AllUsersPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useCurrentUser();

  const [users, setUsers] = useState<UserProfile[]>([]);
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user && user.role !== "admin") {
      router.replace("/unauthorized");
    }
  }, [authLoading, user, router]);

  const loadUsers = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    setLoading(true);
    try {
      const res = await api.users.listAll({
        status: statusFilter,
        search: search.trim() || undefined,
        page,
        limit: 8,
      });
      setUsers(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [user, statusFilter, search, page]);

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      loadUsers();
    }
  }, [authLoading, user, loadUsers]);

  const handleStatusChange = async (targetId: string, nextStatus: UserStatus) => {
    setBusyId(targetId);
    setOpenMenuId(null);
    try {
      const res = await api.users.updateStatus(targetId, nextStatus);
      toast.success(res.message || `User ${nextStatus}`);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (targetId: string, nextRole: UserRole) => {
    setBusyId(targetId);
    setOpenMenuId(null);
    try {
      const res = await api.users.updateRole(targetId, nextRole);
      toast.success(res.message || `User promoted to ${nextRole}`);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || (user && user.role !== "admin")) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />;
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">All Users</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage donor accounts, block or unblock access, and assign Volunteer or Admin roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 outline-none focus:border-rose-600"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {(["all", "active", "blocked"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  setPage(1);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition cursor-pointer",
                  statusFilter === tab
                    ? "bg-rose-700 text-white"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3, 4].map((n) => (
                  <tr key={n}>
                    <td colSpan={5} className="px-5 py-4">
                      <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                    <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    No users found matching your filter.
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isSelf = item._id === user?._id || item.email === user?.email;
                  const avatarSrc =
                    item.avatar ||
                    `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                      item.name
                    )}`;

                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={avatarSrc}
                            alt={item.name}
                            className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            {item.bloodGroup && (
                              <span className="text-xs font-bold text-rose-700">
                                {item.bloodGroup}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{item.email}</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize",
                            USER_ROLE_STYLES[item.role]
                          )}
                        >
                          {item.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize",
                            USER_STATUS_STYLES[item.status]
                          )}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isSelf ? (
                          <span className="text-xs font-medium text-slate-400">
                            Current Admin
                          </span>
                        ) : (
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              disabled={busyId === item._id}
                              onClick={() =>
                                setOpenMenuId((prev) =>
                                  prev === item._id ? null : item._id
                                )
                              }
                              aria-label="User actions"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>

                            {openMenuId === item._id && (
                              <div className="absolute right-0 z-30 mt-1.5 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                                {item.status === "active" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(item._id, "blocked")}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                    Block User
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(item._id, "active")}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    Unblock User
                                  </button>
                                )}

                                {item.role === "donor" && (
                                  <button
                                    type="button"
                                    onClick={() => handleRoleChange(item._id, "volunteer")}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-sky-700 hover:bg-sky-50 cursor-pointer"
                                  >
                                    <Users className="h-3.5 w-3.5" />
                                    Make Volunteer
                                  </button>
                                )}

                                {item.role !== "admin" && (
                                  <button
                                    type="button"
                                    onClick={() => handleRoleChange(item._id, "admin")}
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-violet-700 hover:bg-violet-50 cursor-pointer"
                                  >
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    Make Admin
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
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
    </div>
  );
}
