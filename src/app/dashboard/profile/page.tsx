"use client";

import { useEffect, useState } from "react";
import { Pencil, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import { BD_DISTRICTS, getUpazilasByDistrict } from "@/data/locations";
import { BLOOD_GROUPS, USER_ROLE_STYLES, USER_STATUS_STYLES, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function DashboardProfilePage() {
  const { user, isLoading, refreshUser } = useCurrentUser();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setAvatar(user.avatar || "");
      setBloodGroup(user.bloodGroup || "");
      setDistrict(user.district || "");
      setUpazila(user.upazila || "");
    }
  }, [user]);

  const upazilas = getUpazilasByDistrict(district);

  const handleCancelEdit = () => {
    if (user) {
      setName(user.name || "");
      setAvatar(user.avatar || "");
      setBloodGroup(user.bloodGroup || "");
      setDistrict(user.district || "");
      setUpazila(user.upazila || "");
    }
    setAvatarFile(null);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setSaving(true);
    try {
      let nextAvatar = avatar;
      if (avatarFile) {
        toast.loading("Uploading new avatar...", { id: "profile-avatar" });
        nextAvatar = await uploadImageToImgbb(avatarFile);
        toast.dismiss("profile-avatar");
      }

      await api.users.updateMe({
        name: name.trim(),
        avatar: nextAvatar,
        bloodGroup: bloodGroup as typeof user extends null ? never : NonNullable<typeof user>["bloodGroup"],
        district,
        upazila,
      });

      await refreshUser();
      setAvatarFile(null);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.dismiss("profile-avatar");
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !user) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />;
  }

  const displayAvatar = avatarFile
    ? URL.createObjectURL(avatarFile)
    : avatar ||
      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
        user.name || "User"
      )}`;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        {/* Top Header with Edit / Save button */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <img
              src={displayAvatar}
              alt={user.name}
              className="h-16 w-16 rounded-full border-2 border-rose-100 object-cover shadow-xs"
            />
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize",
                    USER_ROLE_STYLES[user.role]
                  )}
                >
                  {user.role}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize",
                    USER_STATUS_STYLES[user.status]
                  )}
                >
                  {user.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <Button variant="primary" onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button type="submit" form="profile-form" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Profile Form */}
        <form id="profile-form" onSubmit={handleSave} className="mt-6 space-y-5">
          {isEditing && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Upload className="h-4 w-4 text-rose-700" />
                Update Profile Avatar (ImgBB)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-rose-800 cursor-pointer"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                disabled={!isEditing}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600 focus:ring-2 focus:ring-rose-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address (Not Editable)
              </label>
              <input
                type="email"
                disabled
                readOnly
                value={user.email}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Blood Group
              </label>
              <select
                disabled={!isEditing}
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600"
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
                District
              </label>
              <select
                disabled={!isEditing}
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setUpazila("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600"
              >
                <option value="">Select district</option>
                {BD_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Upazila
              </label>
              <select
                disabled={!isEditing || !district}
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none disabled:bg-slate-100 disabled:text-slate-600 focus:border-rose-600"
              >
                <option value="">
                  {district ? "Select upazila" : "Select district first"}
                </option>
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
