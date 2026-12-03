import { Router, Request, Response } from "express";
import { requireAdmin } from "../../middleware/auth.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { sendError, sendSuccess } from "../../lib/response.js";
import { supabaseAdmin } from "../../db/supabase.js";
import { getBroadcaster } from "../../websocket/feature-flags-broadcaster.js";
import { FeatureFlagResponse } from "../../types/feature-flag.js";

const router = Router();

/**
 * POST /api/admin/flags/:id/kill-switch — Emergency disable
 *
 * Instantly disables a flag (sets enabled: false) and increments version.
 * Response includes the updated flag object.
 *
 * Usage:
 * curl -X POST \
 *   -H "Authorization: Bearer {token}" \
 *   https://api.ravikisan.com.np/api/admin/flags/{flagId}/kill-switch
 */
router.post(
  "/:id/kill-switch",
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

    // If already disabled, just return it
    if (!currentData.enabled) {
      const response: FeatureFlagResponse = {
        ok: true,
        data: {
          id: currentData.id,
          name: currentData.name,
          enabled: currentData.enabled,
          description: currentData.description,
          tierAccess: currentData.tierAccess,
          version: currentData.version,
          createdAt: currentData.createdAt,
          updatedAt: currentData.updatedAt,
          createdBy: currentData.createdBy,
          updatedBy: currentData.updatedBy,
          metadata: currentData.metadata,
        },
      };
      return sendSuccess(res, response);
    }

    // Disable the flag immediately
    const now = new Date().toISOString();
    const userId = (req as any).user?.id ?? "system";

    const { data: updatedData, error: updateError } = await supabaseAdmin
      .from("feature_flags")
      .update({
        enabled: false,
        updatedAt: now,
        updatedBy: userId,
        version: (currentData.version ?? 1) + 1,
        metadata: {
          ...(currentData.metadata ?? {}),
          killSwitchAt: now,
          killSwitchBy: userId,
        },
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError || !updatedData) {
      return sendError(res, "Failed to trigger kill switch", 500);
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

    // Broadcast to all connected clients
    try {
      getBroadcaster().broadcastFlagKilled(response.data);
    } catch (error) {
      // Broadcaster not available, continue without real-time update
      console.warn("Broadcaster not available for kill switch notification");
    }

    return sendSuccess(res, response);
  }),
);

export default router;
