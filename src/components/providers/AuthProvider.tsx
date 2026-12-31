"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!session?.user) {
      setProfile(null);
      return;
    }

    setProfileLoading(true);
    try {
      const res = await api.users.getMe();
      setProfile(res.data);
    } catch {
      // Fallback to BetterAuth session fields if backend is temporarily unreachable
      const u = session.user as Record<string, unknown>;
      setProfile({
        _id: String(u.id || ""),
        name: String(u.name || ""),
        email: String(u.email || ""),
        avatar: String(u.avatar || u.image || ""),
        bloodGroup: (String(u.bloodGroup || "") as UserProfile["bloodGroup"]),
        district: String(u.district || ""),
        upazila: String(u.upazila || ""),
        role: (String(u.role || "donor") === "user" ? "donor" : String(u.role || "donor")) as UserProfile["role"],
        status: (String(u.status || "active") as UserProfile["status"]),
      });
    } finally {
      setProfileLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    if (!isPending) {
      loadProfile();
    }
  }, [isPending, loadProfile]);

  const isLoading = isPending || (Boolean(session?.user) && !profile && profileLoading);

  return (
    <AuthContext.Provider
      value={{
        user: profile,
        isLoading,
        isAuthenticated: Boolean(session?.user),
        refreshUser: loadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(AuthContext);
}
