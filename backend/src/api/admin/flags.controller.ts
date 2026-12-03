import { Router, Request, Response } from "express";
import { requireAdmin } from "../../middleware/auth.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { sendError, sendSuccess } from "../../lib/response.js";
import { supabaseAdmin } from "../../db/supabase.js";
import { getBroadcaster } from "../../websocket/feature-flags-broadcaster.js";
import {
  FeatureFlag,
  CreateFeatureFlagRequest,
  UpdateFeatureFlagRequest,
  ListFeatureFlagsResponse,
  FeatureFlagResponse,
} from "../../types/feature-flag.js";
import { z } from "zod";

/**
 * Admin API for Feature Flags (owner-only)
 *
 * Routes:
 * - GET  /api/admin/flags        — list all flags
 * - POST /api/admin/flags        — create new flag
 * - PUT  /api/admin/flags/:id    — update flag (version auto-incremented)
 * - DELETE /api/admin/flags/:id  — soft delete flag
 *
 * All routes require owner authentication (requireAdmin middleware)
 */

const router = Router();

// ── Validation Schemas ───────────────────────────────────────────────────────

const createFlagSchema = z.object({
  name: z.string().min(1).max(128).regex(/^[a-z0-9_]+$/),
  enabled: z.boolean(),
  description: z.string().min(1).max(500),
  tierAccess: z.enum(["visitor", "member", "plus", "pro", "owner"]),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const updateFlagSchema = z.object({
  enabled: z.boolean().optional(),
  description: z.string().min(1).max(500).optional(),
  tierAccess: z.enum(["visitor", "member", "plus", "pro", "owner"]).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Convert database row to FeatureFlag object
 */
function rowToFlag(row: any): FeatureFlag | null {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    enabled: row.enabled,
    description: row.description,
    tierAccess: row.tierAccess,
    version: row.version ?? 1,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
    metadata: row.metadata,
  };
}

// ── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/admin/flags — List all feature flags
 *
 * Owner-only. Returns all flags (enabled and disabled).
 */
router.get(
  "/",
  requireAdmin,
  asyncHandler(async (_req: Request, res: Response) => {
    const { data, error } = await supabaseAdmin
      .from("feature_flags")
      .select("*");

    if (error) {
      return sendError(res, `Database error: ${error.message}`, 500);
    }

    const flags: FeatureFlag[] = (data || [])
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(rowToFlag)
      .filter((f): f is FeatureFlag => f !== null);

    const response: ListFeatureFlagsResponse = {
      ok: true,
      data: flags,
    };
    return sendSuccess(res, response);
  }),
);

/**
 * POST /api/admin/flags — Create a new feature flag
 *
 * Owner-only. Creates a new flag with version 1.
 * Name must be unique; returns 400 if duplicate.
 */
router.post(
  "/",
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const parseResult = createFlagSchema.safeParse(req.body);
    if (!parseResult.success) {
      return sendError(res, "Invalid flag data", 400);
    }

    const payload: CreateFeatureFlagRequest = parseResult.data;

    // Check for duplicate name
    const { data: existing, error: checkError } = await supabaseAdmin
      .from("feature_flags")
      .select("id")
      .eq("name", payload.name)
      .limit(1);

    if (checkError) {
      return sendError(res, `Database error: ${checkError.message}`, 500);
    }

    if (existing && existing.length > 0) {
      return sendError(res, `Flag with name "${payload.name}" already exists`, 400);
    }

    // Create new flag document
    const now = new Date().toISOString();
    const userId = (req as any).user?.id ?? "system";

    const { data: newData, error: createError } = await supabaseAdmin
      .from("feature_flags")
      .insert([
        {
          name: payload.name,
          enabled: payload.enabled,
          description: payload.description,
          tierAccess: payload.tierAccess,
          version: 1,
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
          updatedBy: userId,
          metadata: payload.metadata ?? {},
        },
      ])
      .select()
      .single();

    if (createError) {
      return sendError(res, `Failed to create flag: ${createError.message}`, 500);
    }

    const newFlag = rowToFlag(newData);
    if (!newFlag) {
      return sendError(res, "Failed to create flag", 500);
    }

    // Broadcast to all connected clients
    try {
      getBroadcaster().broadcastFlagCreated(newFlag);
    } catch (error) {
      // Broadcaster not available, continue without real-time update
      console.warn("Broadcaster not available for flag creation notification");
    }

    const response: FeatureFlagResponse = {
      ok: true,
      data: newFlag,
    };
    return res.status(201).json(response);
  }),
);

/**
 * PUT /api/admin/flags/:id — Update an existing feature flag
 *
 * Owner-only. Updates only specified fields; version is auto-incremented.
 * Returns 404 if flag not found.
 */
router.put(
  "/:id",
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    const parseResult = updateFlagSchema.safeParse(req.body);
    if (!parseResult.success) {
      return sendError(res, "Invalid update data", 400);
    }

    const payload: UpdateFeatureFlagRequest = parseResult.data;

    // Fetch current flag
    const { data: currentData, error: fetchError } = await supabaseAdmin
      .from("feature_flags")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !currentData) {
      return sendError(res, "Flag not found", 404);
    }

    const currentFlag = rowToFlag(currentData);
    if (!currentFlag) {
      return sendError(res, "Flag not found", 404);
    }

    // Build update object
    const now = new Date().toISOString();
    const userId = (req as any).user?.id ?? "system";

    const updateData: any = {
      updatedAt: now,
      updatedBy: userId,
      version: (currentFlag.version ?? 1) + 1,
    };

    if (payload.enabled !== undefined) updateData.enabled = payload.enabled;
    if (payload.description !== undefined) updateData.description = payload.description;
    if (payload.tierAccess !== undefined) updateData.tierAccess = payload.tierAccess;
    if (payload.metadata !== undefined) updateData.metadata = payload.metadata;

    // Perform update
    const { data: updatedData, error: updateError } = await supabaseAdmin
      .from("feature_flags")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (updateError || !updatedData) {
      return sendError(res, "Failed to update flag", 500);
    }

    const updatedFlag = rowToFlag(updatedData);
    if (!updatedFlag) {
      return sendError(res, "Failed to retrieve updated flag", 500);
    }

    // Broadcast to all connected clients
    try {
      getBroadcaster().broadcastFlagUpdated(updatedFlag);
    } catch (error) {
      // Broadcaster not available, continue without real-time update
      console.warn("Broadcaster not available for flag update notification");
    }

    const response: FeatureFlagResponse = {
      ok: true,
      data: updatedFlag,
    };
    return sendSuccess(res, response);
  }),
);

/**
 * DELETE /api/admin/flags/:id — Soft delete a feature flag
 *
 * Owner-only. Sets `enabled: false` and updates metadata with deletion timestamp.
 * Returns 404 if flag not found.
 */
router.delete(
  "/:id",
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    // Fetch current flag
    const { data: currentData, error: fetchError } = await supabaseAdmin
      .from("feature_flags")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !currentData) {
      return sendError(res, "Flag not found", 404);
    }

    const currentFlag = rowToFlag(currentData);
    if (!currentFlag) {
      return sendError(res, "Flag not found", 404);
    }

    // Soft delete: set enabled to false, record deletion time
    const now = new Date().toISOString();
    const userId = (req as any).user?.id ?? "system";

    const { data: updatedData, error: updateError } = await supabaseAdmin
      .from("feature_flags")
      .update({
        enabled: false,
        updatedAt: now,
        updatedBy: userId,
        version: (currentFlag.version ?? 1) + 1,
        metadata: {
          ...(currentFlag.metadata ?? {}),
          deletedAt: now,
          deletedBy: userId,
        },
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError || !updatedData) {
      return sendError(res, "Failed to delete flag", 500);
    }

    const updatedFlag = rowToFlag(updatedData);
    if (!updatedFlag) {
      return sendError(res, "Failed to retrieve deleted flag", 500);
    }

    // Broadcast to all connected clients
    try {
      getBroadcaster().broadcastFlagDeleted(id);
    } catch (error) {
      // Broadcaster not available, continue without real-time update
      console.warn("Broadcaster not available for flag deletion notification");
    }

    const response: FeatureFlagResponse = {
      ok: true,
      data: updatedFlag,
    };
    return sendSuccess(res, response);
  }),
);

export default router;
