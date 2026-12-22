import { Router, Request, Response } from "express";
import supportRequests from "../platform/support.controller";
import { z } from "zod";
import { requireAuth, isOwnerEmail, type AuthedRequest } from "../../middleware/auth";
import { normalizeRole } from "../../auth/types";
import {
  findPendingPremiumRequest,
  getProfileById,
  insertPremiumRequest,
  listPremiumRequests,
  mergeUnlockWindow,
  updateProfileFields,
} from "../../db/repositories/user.repository.js";
import { listCreditTransactions } from "../../db/repositories/credit.repository.js";
import {
  canUnlockModule,
  canonicalContentIdentity,
  canonicalRouteModuleKey,
  CONTENT_UNLOCK_COSTS,
  contentTargetSchema,
} from "../../utils/sectionAccess";
import {
  ensureDailyCredits,
  spendCredits,
  refundCredits,
  DAILY_CREDIT_POOL,
} from "../../services/credit.service.js";
import { getStorageSnapshot, TIER_STORAGE_LIMITS } from "../../services/profile-storage";
import { getProfile } from "../../services/firestore-profile.service.js";
import { profileMediaPublicUrl } from "../../services/profile-media-url.js";
import { captureEvent } from "../../lib/posthog.js";

/**
 * Persist one server-derived spark-unlock identity into
 * `profiles.credits_unlock` (`{ [identityKey]: expiresAtEpoch }`). The caller
 * awaits this write so a successful response always has a matching window.
 */
async function persistUnlockWindow(
  userId: string,
  identityKey: string,
  expiresAt: number,
): Promise<void> {
  const { error } = await mergeUnlockWindow(userId, identityKey, expiresAt);
  if (error) throw error;
}

const router = Router();
router.use("/support-requests", supportRequests);

const premiumRequestSchema = z.object({
  message: z.string().max(500).optional(),
});

router.get("/storage", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  try {
    const snap = await getStorageSnapshot(user.id, user);
    if ("missing" in snap) {
      res.status(503).json({
        error:
          "Profile storage is unavailable until migration 019 is applied. From backend/, run: node scripts/migrate.mjs",
      });
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    res.json({
      usedBytes: snap.usedBytes,
      limitBytes: snap.limitBytes,
      remainingBytes: snap.remainingBytes,
      unlimited: snap.unlimited,
      tierDefaults: TIER_STORAGE_LIMITS,
    });
  } catch (err: unknown) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const requestId = (req as any).id;

  try {
    const ensured = await ensureDailyCredits(user.id, user.email, user.role);

    // Try to read from Firestore first
    let firestoreProfile = null;
    try {
      firestoreProfile = await getProfile(user.id, requestId);
    } catch (err) {
      console.warn("Firestore profile read failed, will fall back to Postgres:", err);
    }

    // Fallback to Postgres if Firestore read fails or returns null
    let profile: {
      displayName: string | null;
      email: string;
      avatar?: string | null;
      tier: string;
      createdAt: Date;
      updatedAt: Date;
    } | null = firestoreProfile;
    if (!profile) {
      const { data: postgresProfile, error } = await getProfileById(
        user.id,
        "id, full_name, role, credits, credits_limit, premium_status, premium_approved_at, avatar_path",
      );

      if (error) {
        console.error("Failed to fetch profile from Postgres:", error.message);
        res.status(500).json({ error: "Failed to fetch profile" });
        return;
      }

      // Convert Postgres profile to unified format
      if (postgresProfile) {
        profile = {
          displayName: (postgresProfile.full_name as string | null) ?? null,
          email: user.email,
          avatar: (postgresProfile.avatar_path as string | null) ?? null,
          tier: "Member", // Default tier; in Postgres context, use role normalization
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }
    }

    const { data: pendingRequests, error: pendingError } = await listPremiumRequests(user.id, 5);

    if (pendingError) {
      console.error("Failed to fetch pending requests:", pendingError.message);
    }

    res.json({
      id: user.id,
      email: user.email,
      fullName: profile?.displayName ?? null,
      avatarUrl: (profile?.avatar ? profileMediaPublicUrl(profile.avatar) : null) ?? null,
      role: (normalizeRole(user.role) ?? "viewer") as string,
      plan: (user.plan ?? "member") as string,
      credits: ensured.unlimited ? 0 : ensured.credits,
      dailyPool: ensured.unlimited ? null : DAILY_CREDIT_POOL,
      creditsLimit: 100,
      premiumStatus: false,
      premiumApprovedAt: null,
      pendingRequests: pendingRequests ?? [],
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/credits/request", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const parsed = premiumRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid payload" });
    return;
  }

  try {
    const { data: existing } = await findPendingPremiumRequest(user.id);

    if (existing) {
      res.status(400).json({ error: "You already have a pending premium request" });
      return;
    }

    const { data: profile } = await getProfileById(user.id, "premium_status");

    if (profile?.premium_status) {
      res.status(400).json({ error: "You are already a premium member" });
      return;
    }

    const { data, error } = await insertPremiumRequest({
      user_id: user.id,
      message: parsed.data.message ?? null,
      status: "PENDING",
    });

    if (error) {
      console.error("Failed to create premium request:", error.message);
      res.status(500).json({ error: "Failed to submit premium request" });
      return;
    }

    await captureEvent({
      event: "premium_requested",
      properties: { has_message: Boolean(parsed.data.message) },
    });
    res.status(201).json(data);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const UNLOCK_COSTS: Record<"lab3d" | "visuals" | "theory" | "reference" | "imagehub", number> = {
  lab3d: 0,
  visuals: 0,
  theory: 1,
  reference: 1,
  imagehub: 0,
};

const UNLOCK_WINDOW_SECONDS = 1200;

const unlockSchema = z.object({
  category: z.enum(["lab3d", "visuals", "theory", "reference", "imagehub"]),
  /** Legacy route-unlock shape. Content unlocks use `content` instead. */
  moduleKey: z.string().min(1).max(200).optional(),
  /** Canonical corpus coordinates; the server derives the stored identity. */
  content: contentTargetSchema.optional(),
});

router.post("/credits/unlock", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const parsed = unlockSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Unknown content category" });
    return;
  }

  const { category, moduleKey, content } = parsed.data;
  const cost = content ? CONTENT_UNLOCK_COSTS[content.kind] : UNLOCK_COSTS[category];

  let identityKey: string;
  if (content) {
    const identity = canonicalContentIdentity(content);
    if (!identity) {
      res.status(400).json({ error: "Invalid unlock target" });
      return;
    }
    // A simultaneous client moduleKey is deliberately ignored: content identity
    // always comes from the validated coordinates above.
    identityKey = identity.key;
  } else {
    const routeKey = canonicalRouteModuleKey(moduleKey);
    if (!routeKey) {
      res.status(400).json({ error: "Invalid unlock target" });
      return;
    }
    if (!(await canUnlockModule(user, isOwnerEmail(user.email), routeKey))) {
      res.status(403).json({ error: "This section is not available on your plan." });
      return;
    }
    identityKey = routeKey;
  }

  const expiresAt = Math.floor(Date.now() / 1000) + UNLOCK_WINDOW_SECONDS;
  const ownerOnly = !content && category === "imagehub";

  const finishUnlock = async (credits: number, chargedCost: number): Promise<void> => {
    try {
      await persistUnlockWindow(user.id, identityKey, expiresAt);
    } catch (err: unknown) {
      console.error("Unlock: failed to persist spark window for", user.id, err);
      if (chargedCost > 0) {
        try {
          await refundCredits(
            user.id,
            chargedCost,
            `Refund: content unlock window failed (${identityKey})`,
          );
        } catch (refundErr: unknown) {
          console.error("Unlock: refund failed for", user.id, refundErr);
        }
      }
      res.status(500).json({ error: "Failed to open unlock window" });
      return;
    }
    await captureEvent({
      event: "content_unlocked",
      properties: { category, content_kind: content?.kind ?? null, sparks_spent: chargedCost },
    });
    res.json({ credits, expiresAt, cost: chargedCost, moduleKey: identityKey });
  };

  try {
    if (cost === 0) {
      const { data: freeProfile, error: profileError } = await getProfileById(
        user.id,
        "role, credits, premium_status",
      );
      if (profileError) {
        console.error("Unlock: profile lookup failed:", profileError.message);
        res.status(500).json({ error: "Failed to load profile" });
        return;
      }
      if (ownerOnly && !isOwnerEmail(user.email)) {
        res.status(403).json({
          error: "The Diagram Hub is reserved for owner accounts.",
        });
        return;
      }
      await finishUnlock((freeProfile?.credits as number | undefined) ?? 0, 0);
      return;
    }

    const { data: profile, error: profileError } = await getProfileById(
      user.id,
      "role, credits, premium_status",
    );

    if (profileError) {
      console.error("Unlock: profile lookup failed:", profileError.message);
      res.status(500).json({ error: "Failed to load profile" });
      return;
    }

    const role = normalizeRole(profile?.role as string | null);
    const premiumStatus = (profile?.premium_status as boolean | undefined) ?? false;
    const owner = isOwnerEmail(user.email);

    if (ownerOnly) {
      if (!owner) {
        res.status(403).json({
          error: "The Diagram Hub is reserved for owner accounts.",
        });
        return;
      }
      await finishUnlock((profile?.credits as number | undefined) ?? 0, 0);
      return;
    }

    if (premiumStatus) {
      await finishUnlock((profile?.credits as number | undefined) ?? 0, 0);
      return;
    }

    const ensured = await ensureDailyCredits(user.id, user.email, role, premiumStatus);

    if (ensured.unlimited) {
      await finishUnlock((profile?.credits as number | undefined) ?? 0, 0);
      return;
    }

    if (ensured.credits < cost) {
      res.status(402).json({
        error: "Insufficient credits",
        required: cost,
        current: ensured.credits,
        message: "You need more content sparks to unlock this note.",
      });
      return;
    }

    const reason = `Content spark: unlocked ${content?.kind ?? category} (${identityKey}) for 20-min window`;
    const remaining = await spendCredits(user.id, cost, reason);

    if (remaining === null) {
      console.error("Unlock: atomic credit spend failed for", user.id);
      res.status(500).json({ error: "Failed to deduct credits" });
      return;
    }

    await finishUnlock(remaining, cost);
  } catch (err: any) {
    console.error("Unlock error:", err?.message ?? err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/credits/transactions", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;

  try {
    const { data, error } = await listCreditTransactions(user.id, 50);

    if (error) {
      console.error("Failed to fetch transactions:", error.message);
      res.status(500).json({ error: "Failed to fetch transactions" });
      return;
    }

    res.json(data ?? []);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
