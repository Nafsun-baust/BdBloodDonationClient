"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Droplets,
  HeartHandshake,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { clearCachedApiToken } from "@/lib/api-client";
import { useCurrentUser } from "@/components/providers/AuthProvider";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn, USER_ROLE_STYLES } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useCurrentUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = user?.role || "donor";

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard },
    { href: "/dashboard/profile", label: "My Profile", icon: UserCircle },
    ...(role === "donor"
      ? [
          {
            href: "/dashboard/my-donation-requests",
            label: "My Donation Requests",
            icon: Droplets,
          },
          {
            href: "/dashboard/create-donation-request",
            label: "Create Donation Request",
            icon: PlusCircle,
          },
        ]
      : []),
    ...(role === "admin"
      ? [
          { href: "/dashboard/all-users", label: "All Users", icon: Users },
          {
            href: "/dashboard/all-blood-donation-request",
            label: "All Blood Donation Requests",
            icon: ListChecks,
          },
          {
            href: "/dashboard/my-donation-requests",
            label: "My Donation Requests",
            icon: Droplets,
          },
          {
            href: "/dashboard/create-donation-request",
            label: "Create Donation Request",
            icon: PlusCircle,
          },
        ]
      : []),
    ...(role === "volunteer"
      ? [
          {
            href: "/dashboard/all-blood-donation-request",
            label: "All Blood Donation Requests",
            icon: ListChecks,
          },
          {
            href: "/dashboard/my-donation-requests",
            label: "My Donation Requests",
            icon: Droplets,
          },
          {
            href: "/dashboard/create-donation-request",
            label: "Create Donation Request",
            icon: PlusCircle,
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    clearCachedApiToken();
    await signOut();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  };

  const avatarSrc =
    user?.avatar ||
    `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
      user?.name || "User"
    )}`;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
        <BrandLogo light size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* User Profile Card in Sidebar */}
      <div className="border-b border-slate-800 px-4 py-4">
        {isLoading ? (
          <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
        ) : (
          <div className="flex items-center gap-3 rounded-xl bg-slate-900 p-3">
            <img
              src={avatarSrc}
              alt={user?.name || "User"}
              className="h-10 w-10 shrink-0 rounded-full border border-slate-700 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user?.name || "Loading..."}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize",
                    USER_ROLE_STYLES[role]
                  )}
                >
                  {role}
                </span>
                {user?.bloodGroup && (
                  <span className="rounded-full bg-rose-700/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {user.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Primary Sidebar Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active
                  ? "bg-rose-700 text-white shadow-sm shadow-rose-900/40"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Utility Links */}
      <div className="space-y-1 border-t border-slate-800 px-3 py-4">
        <Link
          href="/funding"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
        >
          <HeartHandshake className="h-4 w-4 text-rose-400" />
          Funding
        </Link>
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
        >
          <Home className="h-4 w-4 text-slate-400" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-400 transition hover:bg-rose-950/60 hover:text-rose-300 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFC]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div
            className="relative z-10 h-full w-72 max-w-[85vw]"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area (Full Width, No Top Navbar) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile-only compact menu button trigger */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-2xs cursor-pointer"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
        </div>

        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
