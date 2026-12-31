export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export type UserRole = "donor" | "volunteer" | "admin";

export type UserStatus = "active" | "blocked";

export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: BloodGroup | "";
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface DonationRequest {
  _id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donorId?: string | null;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface FundingRecord {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  amount: number;
  currency: string;
  transactionId: string;
  sessionId: string;
  paymentStatus: string;
  fundedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  totalFundingAmount?: number;
}

export interface AnalyticsOverview {
  totalUsers: number;
  totalDonors: number;
  totalVolunteers: number;
  totalAdmins: number;
  totalFunding: number;
  totalTransactions: number;
  totalDonationRequests: number;
  statusBreakdown: { status: DonationStatus; count: number }[];
  bloodGroupBreakdown: { bloodGroup: BloodGroup; count: number }[];
  trends: {
    daily: { label: string; date: string; requests: number; done: number }[];
    weekly: { label: string; requests: number; done: number }[];
    monthly: { label: string; requests: number; done: number }[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}
