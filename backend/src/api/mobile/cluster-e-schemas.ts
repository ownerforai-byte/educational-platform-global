import { z } from "zod";
import { cursorPageSchema } from "../contracts/public-schemas.js";

/**
 * Wave 3 cluster E mobile contracts (account & aggregation + exam hub).
 *
 * ADDITIVE / self-contained: these schemas live in a NEW mobile file so the
 * cluster's routes + vitest run without editing the orchestrator-owned
 * `contracts/public-schemas.ts`. The orchestrator may consolidate them into
 * public-schemas.ts (additive snippets reported in the integration request);
 * the routes import from here until then. They reuse the shared
 * `cursorPageSchema` envelope so pagination matches every other mobile route.
 */

// ── GET /api/mobile/mindmaps (pre-built tree catalog, plus tier) ────────────

/** Recursive pre-built node — mirrors frontend/features/mindmap/types.ts. */
export interface MobileMindmapNode {
  id: string;
  label: string;
  children?: MobileMindmapNode[];
}

export const mobileMindmapNodeSchema: z.ZodType<MobileMindmapNode> = z.lazy(() =>
  z.object({
    id: z.string(),
    label: z.string(),
    children: z.array(mobileMindmapNodeSchema).optional(),
  }),
);

export const mobileMindmapItemSchema = z.object({
  id: z.string().min(1),
  class: z.string().min(1),
  subject: z.string().min(1),
  unit: z.string().nullable(),
  title: z.string().min(1),
  topicSlug: z.string().nullable(),
  source: z.string(),
  nodeCount: z.number().int().nonnegative(),
});

export const mobileMindmapsResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobileMindmapItemSchema),
});

export const mobileMindmapFileResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    path: z.string().min(1),
    title: z.string(),
    source: z.string(),
    root: mobileMindmapNodeSchema,
  }),
});

// ── GET /api/mobile/credits (shared billing + credits read, member) ─────────

export const mobileCreditInfoSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string().nullable(),
  role: z.string(),
  plan: z.string(),
  credits: z.number(),
  dailyPool: z.number().nullable(),
  creditsLimit: z.number(),
  premiumStatus: z.boolean(),
  premiumApprovedAt: z.string().nullable(),
  pendingRequests: z.array(
    z.object({
      id: z.string(),
      status: z.string(),
      created_at: z.string(),
    }),
  ),
});

export const mobileCreditTransactionSchema = z.object({
  id: z.string(),
  user_id: z.string().optional(),
  actor_id: z.string().nullable().optional(),
  amount: z.number(),
  type: z.string(),
  reason: z.string().nullable().optional(),
  reference_id: z.string().nullable().optional(),
  created_at: z.string(),
});

export const mobileCreditsResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    info: mobileCreditInfoSchema,
    transactions: z.array(mobileCreditTransactionSchema),
  }),
});

// ── GET /api/mobile/users?q= (Find students social read, member) ────────────

export const mobileUserSearchItemSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  username: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  plan: z.string().nullable(),
  role: z.string().nullable(),
});

export const mobileUsersResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    users: z.array(mobileUserSearchItemSchema),
  }),
});