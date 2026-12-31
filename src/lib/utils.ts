import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BloodGroup, DonationStatus, UserRole, UserStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const DONATION_STATUS_STYLES: Record<DonationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  inprogress: "bg-sky-50 text-sky-700 border-sky-200",
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  canceled: "bg-slate-100 text-slate-600 border-slate-200",
};

export const USER_STATUS_STYLES: Record<UserStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  blocked: "bg-rose-50 text-rose-700 border-rose-200",
};

export const USER_ROLE_STYLES: Record<UserRole, string> = {
  admin: "bg-violet-50 text-violet-700 border-violet-200",
  volunteer: "bg-sky-50 text-sky-700 border-sky-200",
  donor: "bg-rose-50 text-rose-700 border-rose-200",
};

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount || 0);
}
