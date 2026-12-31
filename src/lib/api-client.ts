import { authClient } from "@/lib/auth-client";
import type {
  AnalyticsOverview,
  ApiResponse,
  DonationRequest,
  DonationStatus,
  FundingRecord,
  UserProfile,
  UserRole,
  UserStatus,
} from "@/types";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

let cachedJwt: { token: string; expiresAt: number } | null = null;

export function clearCachedApiToken() {
  cachedJwt = null;
}

async function getBearerToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedJwt && Date.now() < cachedJwt.expiresAt) {
    return cachedJwt.token;
  }

  try {
    const jwtResult = await authClient.token();
    const token = jwtResult?.data?.token;
    if (token) {
      cachedJwt = { token, expiresAt: Date.now() + 60 * 1000 };
      return token;
    }
  } catch {
    // Fall back to session token below
  }

  try {
    const sessionResult = await authClient.getSession();
    const sessionToken = sessionResult?.data?.session?.token;
    if (sessionToken) {
      return sessionToken;
    }
  } catch {
    // No active session
  }

  return null;
}

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const { requireAuth = false, headers: customHeaders, ...rest } = options;

  const makeCall = async (forceRefreshToken = false) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(customHeaders as Record<string, string>),
    };

    if (requireAuth) {
      const token = await getBearerToken(forceRefreshToken);
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return fetch(`${API_BASE}${path}`, {
      ...rest,
      headers,
      cache: "no-store",
    });
  };

  let res = await makeCall(false);

  // Retry once with a fresh JWT if expired
  if (res.status === 401 && requireAuth) {
    clearCachedApiToken();
    res = await makeCall(true);
  }

  const json = await res.json().catch(() => ({
    success: false,
    message: res.ok ? "Unexpected response" : `Request failed (${res.status})`,
  }));

  if (!res.ok) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }

  return json as ApiResponse<T>;
}

function buildQuery(params?: Record<string, string | number | undefined>) {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "" && v !== "all") {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  users: {
    getMe: () => apiRequest<UserProfile>("/api/users/me", { requireAuth: true }),
    updateMe: (payload: Partial<Pick<UserProfile, "name" | "avatar" | "bloodGroup" | "district" | "upazila">>) =>
      apiRequest<UserProfile>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
        requireAuth: true,
      }),
    listAll: (params?: { status?: string; search?: string; page?: number; limit?: number }) =>
      apiRequest<UserProfile[]>(`/api/users${buildQuery(params)}`, { requireAuth: true }),
    updateStatus: (id: string, status: UserStatus) =>
      apiRequest<UserProfile>(`/api/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
        requireAuth: true,
      }),
    updateRole: (id: string, role: UserRole) =>
      apiRequest<UserProfile>(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
        requireAuth: true,
      }),
  },

  donors: {
    search: (params: { bloodGroup?: string; district?: string; upazila?: string }) =>
      apiRequest<UserProfile[]>(`/api/donors/search${buildQuery(params)}`),
  },

  donationRequests: {
    listPublic: (params?: { bloodGroup?: string; district?: string; page?: number; limit?: number }) =>
      apiRequest<DonationRequest[]>(`/api/donation-requests/public${buildQuery(params)}`),
    listMy: (params?: { status?: string; page?: number; limit?: number }) =>
      apiRequest<DonationRequest[]>(`/api/donation-requests/my${buildQuery(params)}`, {
        requireAuth: true,
      }),
    listAll: (params?: { status?: string; search?: string; page?: number; limit?: number }) =>
      apiRequest<DonationRequest[]>(`/api/donation-requests/all${buildQuery(params)}`, {
        requireAuth: true,
      }),
    getById: (id: string) =>
      apiRequest<DonationRequest>(`/api/donation-requests/${id}`, { requireAuth: true }),
    create: (payload: {
      recipientName: string;
      recipientDistrict: string;
      recipientUpazila: string;
      hospitalName: string;
      fullAddress: string;
      bloodGroup: string;
      donationDate: string;
      donationTime: string;
      requestMessage: string;
    }) =>
      apiRequest<DonationRequest>("/api/donation-requests", {
        method: "POST",
        body: JSON.stringify(payload),
        requireAuth: true,
      }),
    update: (
      id: string,
      payload: {
        recipientName: string;
        recipientDistrict: string;
        recipientUpazila: string;
        hospitalName: string;
        fullAddress: string;
        bloodGroup: string;
        donationDate: string;
        donationTime: string;
        requestMessage: string;
      }
    ) =>
      apiRequest<DonationRequest>(`/api/donation-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
        requireAuth: true,
      }),
    remove: (id: string) =>
      apiRequest<{ deletedId: string }>(`/api/donation-requests/${id}`, {
        method: "DELETE",
        requireAuth: true,
      }),
    confirmDonate: (id: string) =>
      apiRequest<DonationRequest>(`/api/donation-requests/${id}/donate`, {
        method: "PATCH",
        requireAuth: true,
      }),
    updateStatus: (id: string, donationStatus: DonationStatus) =>
      apiRequest<DonationRequest>(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ donationStatus }),
        requireAuth: true,
      }),
  },

  funding: {
    list: (params?: { page?: number; limit?: number }) =>
      apiRequest<FundingRecord[]>(`/api/funding${buildQuery(params)}`, { requireAuth: true }),
    createCheckoutSession: (amount: number) =>
      apiRequest<{ sessionId: string; url: string }>("/api/funding/checkout-session", {
        method: "POST",
        body: JSON.stringify({
          amount,
          clientOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
        }),
        requireAuth: true,
      }),
    verifySession: (sessionId: string) =>
      apiRequest<{ alreadyVerified: boolean; funding: FundingRecord }>(
        "/api/funding/verify-session",
        {
          method: "POST",
          body: JSON.stringify({ sessionId }),
          requireAuth: true,
        }
      ),
  },

  analytics: {
    getOverview: () =>
      apiRequest<AnalyticsOverview>("/api/analytics/overview", { requireAuth: true }),
  },

  chatbot: {
    ask: (message: string, history: { role: "user" | "assistant"; content: string }[]) =>
      apiRequest<{ reply: string; source: string; model: string }>("/api/chatbot/ask", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      }),
  },

  contact: {
    submit: (payload: {
      name: string;
      email: string;
      phone?: string;
      subject?: string;
      message: string;
    }) =>
      apiRequest<{ _id: string }>("/api/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },
};
