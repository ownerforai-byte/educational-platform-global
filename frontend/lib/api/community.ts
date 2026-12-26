import { apiFetch } from "@/lib/api-client";

/**
 * Community discussions — threads per study space, replies and upvotes.
 *
 * Authors arrive masked server-side (first name + initial); there is no raw
 * name or user id in any payload. `migrated: false` means the
 * `community_threads` tables are not set up on this deployment yet.
 */

export interface CommunityThread {
  id: string;
  spaceId: string;
  title: string;
  body: string;
  /** Masked server-side ("Aarav S."). */
  author: string;
  createdAt: string;
  replyCount: number;
  upvotes: number;
  upvotedByYou: boolean;
}

export interface CommunityReply {
  id: string;
  body: string;
  author: string;
  createdAt: string;
}

export interface CommunityThreadListResponse {
  threads: CommunityThread[];
  migrated: boolean;
}

export interface CommunityThreadDetailResponse {
  thread: CommunityThread | null;
  replies: CommunityReply[];
  migrated: boolean;
}

export interface CommunityWriteResponse {
  thread: CommunityThread | null;
  migrated: boolean;
}

export interface CommunityReplyResponse {
  reply: CommunityReply | null;
  migrated: boolean;
}

export interface CommunityUpvoteResponse {
  upvotes: number;
  upvotedByYou: boolean;
  migrated: boolean;
}

export function listThreads(spaceId: string): Promise<CommunityThreadListResponse> {
  return apiFetch<CommunityThreadListResponse>(
    `/api/community/${encodeURIComponent(spaceId)}/threads`,
  );
}

export interface SpaceMembershipResponse {
  memberCount: number;
  joined: boolean;
  migrated: boolean;
}

export function getSpaceMembership(spaceId: string): Promise<SpaceMembershipResponse> {
  return apiFetch<SpaceMembershipResponse>(
    `/api/community/${encodeURIComponent(spaceId)}/membership`,
  );
}

export function joinSpace(spaceId: string): Promise<SpaceMembershipResponse> {
  return apiFetch<SpaceMembershipResponse>(
    `/api/community/${encodeURIComponent(spaceId)}/membership`,
    { method: "POST" },
  );
}

export function leaveSpace(spaceId: string): Promise<SpaceMembershipResponse> {
  return apiFetch<SpaceMembershipResponse>(
    `/api/community/${encodeURIComponent(spaceId)}/membership`,
    { method: "DELETE" },
  );
}

export function createThread(
  spaceId: string,
  title: string,
  body: string,
): Promise<CommunityWriteResponse> {
  return apiFetch<CommunityWriteResponse>(
    `/api/community/${encodeURIComponent(spaceId)}/threads`,
    { method: "POST", body: JSON.stringify({ title, body }) },
  );
}

export function getThread(threadId: string): Promise<CommunityThreadDetailResponse> {
  return apiFetch<CommunityThreadDetailResponse>(
    `/api/community/threads/${encodeURIComponent(threadId)}`,
  );
}

export function createReply(threadId: string, body: string): Promise<CommunityReplyResponse> {
  return apiFetch<CommunityReplyResponse>(
    `/api/community/threads/${encodeURIComponent(threadId)}/replies`,
    { method: "POST", body: JSON.stringify({ body }) },
  );
}

export function toggleUpvote(threadId: string): Promise<CommunityUpvoteResponse> {
  return apiFetch<CommunityUpvoteResponse>(
    `/api/community/threads/${encodeURIComponent(threadId)}/upvote`,
    { method: "POST" },
  );
}

export interface CommunityModelSetItem {
  id: string;
  kind: "cee" | "neb";
  subject: string;
  classLevel: string;
  question: string;
  answer: string;
  explanation: string;
  provider: string;
  model: string;
  createdAt: string;
}

export interface CommunityModelSetsResponse {
  items: CommunityModelSetItem[];
  total: number;
  subjects: string[];
  kinds: string[];
  updatedAt: string;
}

export function fetchCommunityModelSets(params?: {
  kind?: "cee" | "neb";
  subject?: string;
  classLevel?: string;
  limit?: number;
}): Promise<CommunityModelSetsResponse> {
  const query = new URLSearchParams();
  if (params?.kind) query.set("kind", params.kind);
  if (params?.subject && params.subject !== "all") query.set("subject", params.subject);
  if (params?.classLevel && params.classLevel !== "all") query.set("classLevel", params.classLevel);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return apiFetch<CommunityModelSetsResponse>(
    `/api/community/model-sets${qs ? `?${qs}` : ""}`,
  );
}
