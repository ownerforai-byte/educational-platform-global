import { apiFetch } from "../api-client";

export interface UserCreditInfo {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  credits: number;
  creditsLimit: number;
  premiumStatus: boolean;
  premiumApprovedAt: string | null;
  pendingRequests: Array<{
    id: string;
    status: string;
    created_at: string;
  }>;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  actor_id: string | null;
  amount: number;
  type: "GRANT" | "SPEND" | "ADJUST";
  reason: string | null;
  reference_id: string | null;
  created_at: string;
}

export interface AdminUser extends UserCreditInfo {
  pendingPremiumRequests: number;
}

export interface PremiumRequest {
  id: string;
  user_id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  message: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
    credits: number;
  };
}

export interface AdminStats {
  totalUsers: number;
  premiumUsers: number;
  pendingPremiumRequests: number;
  totalCreditsGranted: number;
  totalCreditsSpent: number;
}

export async function getUserCredits(): Promise<UserCreditInfo> {
  return apiFetch<UserCreditInfo>("/api/user/me");
}

export async function requestPremium(message?: string): Promise<{ id: string; status: string }> {
  return apiFetch<{ id: string; status: string }>("/api/user/credits/request", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export async function getUserTransactions(): Promise<CreditTransaction[]> {
  return apiFetch<CreditTransaction[]>("/api/user/credits/transactions");
}

// Only these content families are accepted by the unlock and reveal endpoints.
const unlockKinds = [
  "concepts", "theory", "guides", "notes", "lessons",
  "formula", "pyqs", "sets", "examples", "exams",
  "practice-practicals", "practicals", "drills", "mindmap", "rails",
  "graph", "documents", "question-bank", "exports", "plans",
] as const;

export function isContentUnlockKind(kind: string): kind is ContentUnlockTarget["kind"] {
  return unlockKinds.some(candidate => candidate === kind);
}

export interface ContentUnlockTarget {
  kind: (typeof unlockKinds)[number];
  classSlug: string;
  subjectSlug: string;
  unitSlug: string;
  filename: string;
}

export interface UnlockResponse {
  credits: number;
  /** Unix epoch seconds — expiration = now + 1200. */
  expiresAt: number;
  /** Coins actually charged (0 for the owner rung). */
  cost: number;
  moduleKey?: string;
}

/**
 * Spend coins to open a content category for the 2-hour window.
 * Server is authoritative: it re-checks the category's cost and the balance.
 * 402 → insufficient credits (apiFetch surfaces the message).
 */
export async function unlockContent(
  category: "lab3d" | "visuals" | "theory" | "reference" | "imagehub",
  moduleKey?: string,
  content?: ContentUnlockTarget,
): Promise<UnlockResponse> {
  return apiFetch<UnlockResponse>("/api/user/credits/unlock", {
    method: "POST",
    body: JSON.stringify({ category, moduleKey, content }),
  });
}

// Admin endpoints
export async function getAdminUsers(): Promise<AdminUser[]> {
  return apiFetch<AdminUser[]>("/api/admin/users");
}

export async function getAdminUserDetails(userId: string): Promise<any> {
  return apiFetch<any>(`/api/admin/users/${userId}`);
}

export async function adjustUserCredits(
  userId: string,
  amount: number,
  reason?: string
): Promise<any> {
  return apiFetch<any>(`/api/admin/users/${userId}/credits`, {
    method: "PATCH",
    body: JSON.stringify({ amount, reason }),
  });
}

export async function updateUserRole(
  userId: string,
  role: string
): Promise<any> {
  return apiFetch<any>(`/api/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function getPremiumRequests(): Promise<PremiumRequest[]> {
  return apiFetch<PremiumRequest[]>("/api/admin/premium-requests");
}

export async function approvePremiumRequest(requestId: string): Promise<any> {
  return apiFetch<any>(`/api/admin/premium-requests/${requestId}/approve`, {
    method: "POST",
  });
}

export async function rejectPremiumRequest(requestId: string): Promise<any> {
  return apiFetch<any>(`/api/admin/premium-requests/${requestId}/reject`, {
    method: "POST",
  });
}

export async function getAdminStats(): Promise<AdminStats> {
  return apiFetch<AdminStats>("/api/admin/stats");
}
