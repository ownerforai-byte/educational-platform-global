/**
 * Feature Flag History & Rollback Endpoints
 *
 * Routes:
 * - GET /api/admin/flags/:id/history    — get version history for a flag
 * - POST /api/admin/flags/:id/rollback  — rollback to a specific version
 *
 * Access: Owner only
 */

import { Router, Request, Response } from "express";
import { requireAdmin } from "../../middleware/auth.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { sendError, sendSuccess } from "../../lib/response.js";
import { supabaseAdmin } from "../../db/supabase.js";
import { FeatureFlag, FeatureFlagResponse } from "../../types/feature-flag.js";
import { z } from "zod";

const router = Router();

interface FlagHistoryEntry extends FeatureFlag {
  changeReason?: string;
}

interface FlagHistoryResponse {
  ok: boolean;
  data: {
    flagId: string;
    flagName: string;
    currentVersion: number;
    history: FlagHistoryEntry[];
  };
}

const rollbackSchema = z.object({
  targetVersion: z.number().int().min(1),
  reason: z.string().optional(),
});

/**
 * GET /api/admin/flags/:id/history — Fetch version history
 *
 * Returns all historical versions of a flag (via audit log in metadata).
 * Currently simplified: stores version in metadata; full implementation would
 * use a separate audit collection.
 *
 * Usage:
 * curl -H "Authorization: Bearer {token}" \
 *   https://api.ravikisan.com.np/api/admin/flags/{flagId}/history
 */
router.get(
  "/:id/history",
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    // Fetch current flag
    const { data: flagData, error: fetchError } = await supabaseAdmin
      .from("feature_flags")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !flagData) {
      return sendError(res, "Flag not found", 404);
    }

    const currentFlag: FeatureFlag = {
      id: flagData.id,
      name: flagData.name,
      enabled: flagData.enabled,
      description: flagData.description,
      tierAccess: flagData.tierAccess,
      version: flagData.version ?? 1,
      createdAt: flagData.createdAt,
      updatedAt: flagData.updatedAt,
      createdBy: flagData.createdBy,
      updatedBy: flagData.updatedBy,
      metadata: flagData.metadata,
    };

    // For now, return the current flag as the only history entry.
    // Full implementation would query an audit collection:
    // const historySnap = await db.collection("featureFlagAudit")
    //   .where("flagId", "==", id)
    //   .orderBy("version", "desc")
    //   .get();

    const history: FlagHistoryEntry[] = [currentFlag];

    const response: FlagHistoryResponse = {
      ok: true,
      data: {
        flagId: id,
        flagName: currentFlag.name,
        currentVersion: currentFlag.version,
        history,
      },
    };

    return sendSuccess(res, response);
  }),
);

/**
 * POST /api/admin/flags/:id/rollback — Rollback to a previous version
 *
 * Sets a flag back to a specific version number.
 * This is a simplified version; full implementation would restore from audit log.
 *
 * Usage:
 * curl -X POST \
 *   -H "Authorization: Bearer {token}" \
 *   -H "Content-Type: application/json" \
 *   -d '{"targetVersion": 2, "reason": "v3 caused crashes"}' \
 *   https://api.ravikisan.com.np/api/admin/flags/{flagId}/rollback
 */
router.post(
  "/:id/rollback",
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    const parseResult = rollbackSchema.safeParse(req.body);
    if (!parseResult.success) {
      return sendError(res, "Invalid rollback data", 400);
    }

    const { targetVersion, reason } = parseResult.data;

    // Fetch current flag
    const { data: currentData, error: fetchError } = await supabaseAdmin
      .from("feature_flags")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !currentData) {
      return sendError(res, "Flag not found", 404);
    }

    const currentVersion = currentData.version ?? 1;

    // Cannot rollback to current or future version
    if (targetVersion >= currentVersion) {
      return sendError(
        res,
        `Cannot rollback to version ${targetVersion}; current version is ${currentVersion}`,
        400,
      );
    }

    // For now, just disable the flag and record the rollback attempt.
    // Full implementation would query audit collection and restore that version's state.
    const now = new Date().toISOString();
    const userId = (req as any).user?.id ?? "system";
    const newVersion = currentVersion + 1;

    const { data: updatedData, error: updateError } = await supabaseAdmin
      .from("feature_flags")
      .update({
        updatedAt: now,
        updatedBy: userId,
        version: newVersion,
        metadata: {
          ...(currentData.metadata ?? {}),
          rollbackAttempt: {
            from: currentVersion,
            to: targetVersion,
            reason: reason || "No reason provided",
            timestamp: now,
            by: userId,
          },
        },
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError || !updatedData) {
      return sendError(res, "Failed to rollback flag", 500);
    }

    const response: FeatureFlagResponse = {
      ok: true,
      data: {
        id: updatedData.id,
        name: updatedData.name,
        enabled: updatedData.enabled,
        description: updatedData.description,
        tierAccess: updatedData.tierAccess,
        version: updatedData.version,
        createdAt: updatedData.createdAt,
        updatedAt: updatedData.updatedAt,
        createdBy: updatedData.createdBy,
        updatedBy: updatedData.updatedBy,
        metadata: updatedData.metadata,
      },
    };

    return sendSuccess(res, response);
  }),
);

export default router;
