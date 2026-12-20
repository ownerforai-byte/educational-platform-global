import { apiFetch } from "../api-client";
import type { UserRole } from "@/lib/auth/roles";
import type { AccessLevel } from "@/lib/core/access-level";

/**
 * Owner console API — every call hits /api/owner/*, which the backend gates
 * to owner accounts (allowlisted owner email or the owner rung). A 403 here
 * simply means "not an owner account".
 */

export interface OwnerStats {
  totalUsers: number;
  premiumUsers: number;
  pendingPremiumRequests: number;
  totalCreditsGranted: number;
  totalCreditsSpent: number;
  content: {
    levels: number;
    classes: number;
    subjects: number;
    chapters: number;
    topics: number;
    resources: number;
  };
}

export interface OwnerOverview {
  stats: OwnerStats;
  recentTransactions: OwnerTransaction[];
  recentUsers: OwnerUser[];
}

export interface OwnerUser {
  id: string;
  full_name: string | null;
  email: string;
  role: "member" | "plus" | "pro" | "owner" | null;
  /** Live profiles.plan from the DB. */
  plan?: string | null;
  /** The rung the user actually experiences (role/plan/premium folded by the backend resolver). */
  effectiveTier?: AccessLevel;
  /** Live daily Veer spark limit for this user (`null` = unlimited). */
  sparkLimit?: number | null;
  credits: number;
  credits_limit?: number | null;
  premium_status: boolean;
  premium_approved_at?: string | null;
  access_status?: "PENDING" | "ACTIVE" | "REJECTED";
  created_at?: string;
}

export interface OwnerTransaction {
  id: string;
  user_id: string;
  actor_id: string | null;
  amount: number;
  type: "GRANT" | "SPEND" | "ADJUST";
  reason: string | null;
  reference_id: string | null;
  created_at: string;
  userEmail?: string | null;
  actorEmail?: string | null;
}

export interface OwnerPremiumRequest {
  id: string;
  user_id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  message: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profiles?: {
    id: string;
    full_name: string | null;
    email: string;
    role: string;
    credits: number;
  } | null;
}

export interface OwnerSetting {
  key: string;
  value: unknown;
  description?: string | null;
  updated_by?: string | null;
}

export interface OwnerUserDetail {
  profile: OwnerUser & Record<string, unknown>;
  creditHistory: OwnerTransaction[];
  premiumRequests: OwnerPremiumRequest[];
}

export interface OwnerActivity extends OwnerTransaction {}

// ── Endpoints ───────────────────────────────────────────────────────────────

export function getOwnerOverview(): Promise<OwnerOverview> {
  return apiFetch<OwnerOverview>("/api/owner/overview");
}

export function getOwnerUsers(q?: string): Promise<OwnerUser[]> {
  const search = q?.trim();
  return apiFetch<OwnerUser[]>(`/api/owner/users${search ? `?q=${encodeURIComponent(search)}` : ""}`);
}

export function getOwnerUserDetail(userId: string): Promise<OwnerUserDetail> {
  return apiFetch<OwnerUserDetail>(`/api/owner/users/${userId}`);
}

export function adjustOwnerUserCredits(
  userId: string,
  amount: number,
  reason?: string
): Promise<{ success: true; newCredits: number }> {
  return apiFetch(`/api/owner/users/${userId}/credits`, {
    method: "PATCH",
    body: JSON.stringify({ amount, reason }),
  });
}

/** Bytes cap for profile/community storage; `null` restores the tier default. */
export function updateOwnerUserBadges(
  userId: string,
  badgeIds: string[],
): Promise<{ success: true; assignedBadgeIds: string[] }> {
  return apiFetch(`/api/owner/users/${userId}/badges`, {
    method: "PATCH",
    body: JSON.stringify({ badgeIds }),
  });
}

export function updateOwnerUserStorageLimit(
  userId: string,
  storage_limit_bytes: number | null,
): Promise<{ success: true; storage_limit_bytes: number | null }> {
  return apiFetch(`/api/owner/users/${userId}/storage-limit`, {
    method: "PATCH",
    body: JSON.stringify({ storage_limit_bytes }),
  });
}

/** Grant an access tier — the backend writes role + plan + premium together. Owner is grantable to a non-owner; existing owners are protected server-side. */
export function updateOwnerUserRole(
  userId: string,
  role: UserRole
): Promise<{ success: true; newRole: string; effectiveTier: AccessLevel }> {
  return apiFetch(`/api/owner/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export function deleteOwnerUser(userId: string): Promise<{ success: true }> {
  return apiFetch(`/api/owner/users/${userId}`, { method: "DELETE" });
}

/**
 * Grant or revoke platform access (owner approval of a new signup).
 * `role` is granted in the SAME call — an approval is one decision, not an
 * approval followed by a separate tier pass.
 */
export function setOwnerUserAccessStatus(
  userId: string,
  accessStatus: "ACTIVE" | "REJECTED" | "PENDING",
  role?: UserRole,
): Promise<{ success: true; userId: string; status: string; effectiveTier?: AccessLevel }> {
  return apiFetch(`/api/owner/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify(role ? { status: accessStatus, role } : { status: accessStatus }),
  });
}

export function bulkUpdateOwnerUserRole(
  userIds: string[],
  role: UserRole,
): Promise<{
  success: true;
  role: string;
  applied: string[];
  skipped: Array<{ userId: string; reason: string }>;
  requested: number;
}> {
  return apiFetch("/api/owner/users/bulk-tier", {
    method: "POST",
    body: JSON.stringify({ userIds, role }),
  });
}

export function bulkOwnerUserAccessStatus(
  userIds: string[],
  status: "ACTIVE" | "REJECTED",
  role?: UserRole,
): Promise<{
  success: true;
  status: string;
  role: string | null;
  applied: string[];
  skipped: Array<{ userId: string; reason: string }>;
  requested: number;
}> {
  return apiFetch("/api/owner/users/bulk-status", {
    method: "POST",
    body: JSON.stringify(role ? { userIds, status, role } : { userIds, status }),
  });
}

/**
 * Live wipe: REJECT every ACTIVE non-owner account in the database.
 * Keeps only ravikisan1814@gmail.com. Pending signups stay pending.
 */
export function revokeAllOwnerAccess(): Promise<{
  success: true;
  revoked: number;
  applied: string[];
  skipped: Array<{ userId: string; reason: string }>;
}> {
  return apiFetch("/api/owner/users/revoke-all", { method: "POST" });
}

/** Reset all non-owner accounts to ACTIVE member plan (owner upgrades later). */
export function resetAllUsersToMemberBaseline(): Promise<{
  success: true;
  reset: number;
  applied: string[];
  skipped: Array<{ userId: string; reason: string }>;
}> {
  return apiFetch("/api/owner/users/member-baseline-all", { method: "POST" });
}

export function getOwnerPremiumRequests(): Promise<OwnerPremiumRequest[]> {
  return apiFetch<OwnerPremiumRequest[]>("/api/owner/premium-requests");
}

export function approveOwnerPremiumRequest(
  requestId: string
): Promise<{ success: true; creditsGranted: number }> {
  return apiFetch(`/api/owner/premium-requests/${requestId}/approve`, { method: "POST" });
}

export function rejectOwnerPremiumRequest(
  requestId: string
): Promise<{ success: true }> {
  return apiFetch(`/api/owner/premium-requests/${requestId}/reject`, { method: "POST" });
}

export function getOwnerSettings(): Promise<{ settings: OwnerSetting[] }> {
  return apiFetch<{ settings: OwnerSetting[] }>("/api/owner/settings");
}

export function updateOwnerSettings(
  settings: Array<{ key: string; value: unknown }>
): Promise<{ settings: Array<{ key: string; value: unknown }> }> {
  return apiFetch("/api/owner/settings", {
    method: "PATCH",
    body: JSON.stringify({ settings }),
  });
}

export function getOwnerActivity(): Promise<OwnerActivity[]> {
  return apiFetch<OwnerActivity[]>("/api/owner/activity");
}

/** Divide credits across individual Gmails in one call (explicit per-email amounts). */
export function bulkOwnerCredits(
  grants: Array<{ email: string; amount: number }>,
  reason?: string
): Promise<{ applied: Array<{ email: string; userId: string; newCredits: number }>; notFound: string[]; requested: number }> {
  return apiFetch("/api/owner/credits/bulk", {
    method: "POST",
    body: JSON.stringify({ grants, reason }),
  });
}

/** Grant the same credit amount to every user. */
export function creditEveryone(
  amount: number,
  reason?: string
): Promise<{ applied: number; total: number; amount: number }> {
  return apiFetch("/api/owner/credits/everyone", {
    method: "POST",
    body: JSON.stringify({ amount, reason }),
  });
}

export interface OwnerChatSession {
  session: string;
  messages: number;
  lastMessageAt: string;
  preview: string;
}

export interface OwnerChatMessage {
  id?: string;
  session: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

/** Tracking: read any user's AI chat history (sessions, or one session's messages). */
export function getOwnerUserChats(
  userId: string,
  session?: string,
  limit = 200
): Promise<{ sessions: OwnerChatSession[]; messages: OwnerChatMessage[]; migrated: boolean }> {
  const qs = new URLSearchParams({ limit: String(limit) });
  if (session) qs.set("session", session);
  return apiFetch(`/api/owner/users/${userId}/chats?${qs.toString()}`);
}

