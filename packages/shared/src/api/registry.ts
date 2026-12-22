import { z } from "zod";
import {
  accessRequestSchema,
  bookmarkRowSchema,
  progressRowSchema,
  publicConfigSchema,
  userStateSchema,
} from "./contracts";
import { apiErrorSchema } from "./envelope";

/**
 * Endpoint registry — the single build-time source for the OpenAPI 3.1 spec,
 * the generated TypeScript client and the generated Kotlin DTOs
 * (`npm run contracts:generate`). Add an endpoint here only when its runtime
 * shape is already served by the backend; `response` describes the `data`
 * payload that `apiFetch` returns after unwrapping the envelope.
 */

export type HttpMethod = "get" | "post" | "put" | "delete" | "patch";
export type EndpointAuth = "public" | "session";

export interface EndpointContract {
  /** Stable operationId; becomes the generated client method name. */
  id: string;
  method: HttpMethod;
  /** OpenAPI-style path with `{param}` placeholders, rooted at the server URL. */
  path: string;
  summary: string;
  tag: string;
  auth: EndpointAuth;
  pathParams?: readonly string[];
  body?: z.ZodType;
  response: z.ZodType;
}

/** Named component schemas exported to OpenAPI and Kotlin. */
export const contractComponents = {
  ApiError: apiErrorSchema,
  PublicConfig: publicConfigSchema,
  UserState: userStateSchema,
  ProgressRow: progressRowSchema,
  BookmarkRow: bookmarkRowSchema,
  AccessRequest: accessRequestSchema,
} as const satisfies Record<string, z.ZodType>;

const userStatePutSchema = z.object({
  payload: z.unknown(),
  baseVersion: z.number().int().nonnegative().optional(),
});

const deletedSchema = z.object({ ok: z.boolean().optional() });

export const endpointContracts = [
  {
    id: "getPublicConfig",
    method: "get",
    path: "/api/config",
    summary: "Public runtime flags (no user data).",
    tag: "platform",
    auth: "public",
    response: publicConfigSchema,
  },
  {
    id: "getUserState",
    method: "get",
    path: "/api/user-state/{namespace}",
    summary: "Read one account-backed personal store.",
    tag: "user",
    auth: "session",
    pathParams: ["namespace"],
    response: userStateSchema,
  },
  {
    id: "putUserState",
    method: "put",
    path: "/api/user-state/{namespace}",
    summary: "Write one personal store with optimistic concurrency (409 on stale baseVersion).",
    tag: "user",
    auth: "session",
    pathParams: ["namespace"],
    body: userStatePutSchema,
    response: userStateSchema,
  },
  {
    id: "listProgress",
    method: "get",
    path: "/api/progress",
    summary: "Topics this user has touched.",
    tag: "curriculum",
    auth: "session",
    response: z.array(progressRowSchema),
  },
  {
    id: "listBookmarks",
    method: "get",
    path: "/api/bookmarks",
    summary: "The user's bookmarks.",
    tag: "user",
    auth: "session",
    response: z.array(bookmarkRowSchema),
  },
  {
    id: "deleteBookmark",
    method: "delete",
    path: "/api/bookmarks/{id}",
    summary: "Remove one bookmark.",
    tag: "user",
    auth: "session",
    pathParams: ["id"],
    response: deletedSchema,
  },
  {
    id: "listAccessRequests",
    method: "get",
    path: "/api/access-requests",
    summary: "The user's tier access requests.",
    tag: "user",
    auth: "session",
    response: z.array(accessRequestSchema),
  },
] as const satisfies readonly EndpointContract[];

export type EndpointId = (typeof endpointContracts)[number]["id"];
