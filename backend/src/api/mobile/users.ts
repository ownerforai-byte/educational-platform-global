import { Router, Request, Response } from "express";
import { supabaseAdmin } from "../../db/supabase";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { serverError } from "../../middleware/error-handler";
import { profileMediaPublicUrl } from "../../services/profile-media-url";
import { mobileUsersResponseSchema } from "./cluster-e-schemas.js";

/**
 * GET /api/mobile/users?q= — the "Find students" social read for the native
 * /users screen (Wave 3 cluster E).
 *
 * REUSE: same `profiles` search the website's /users page consumes
 * (frontend/lib/api/profile.ts → searchUsers `/api/users?q=`, served by
 * backend/src/api/user/profile-hub.controller.ts `userSearch`). This thin
 * adapter wraps the identical read in the mobile-v1 envelope; it is NOT a new
 * data source and adds no write path.
 *
 * ACCESS: /users is minLevel "member" (frontend/lib/core/navigation.ts) —
 * requireAuth. Visibility rules match the website: public profiles are
 * visible to any signed-in viewer, "members" to signed-in viewers, "private"
 * only to their owner. Per-user search → private, no-store.
 *
 * ADDITIVE: no existing route changes.
 */
const router = Router();

interface SearchRow {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_path: string | null;
  plan: string | null;
  role: string | null;
  profile_visibility: string | null;
}

function isMissingTable(error: { message?: string } | null): boolean {
  const msg = (error?.message ?? "").toLowerCase();
  return (
    msg.includes("could not find the table") ||
    msg.includes("does not exist") ||
    msg.includes("schema cache") ||
    (msg.includes("column") && msg.includes("does not exist"))
  );
}

/** Website canViewProfile, with a signed-in viewer guaranteed by requireAuth. */
function canView(row: SearchRow, viewerId: string): boolean {
  const vis = (row.profile_visibility ?? "public").toLowerCase();
  if (vis === "public") return true;
  if (viewerId === row.id) return true;
  if (vis === "members") return true;
  return false;
}

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const viewer = (req as AuthedRequest).user;
  const q = (typeof req.query.q === "string" ? req.query.q : "").trim().toLowerCase();
  if (q.length < 2) {
    res.status(400).json({ ok: false, error: { code: "BAD_QUERY", message: "Enter at least 2 characters to search" } });
    return;
  }
  if (q.length > 80) {
    res.status(400).json({ ok: false, error: { code: "BAD_QUERY", message: "Search query is too long" } });
    return;
  }
  try {
    const columns = "id, full_name, username, avatar_path, plan, role, profile_visibility";
    const pattern = `%${q}%`;
    const [byUsername, byFullName] = await Promise.all([
      supabaseAdmin.from("profiles").select(columns).ilike("username", pattern).limit(40),
      supabaseAdmin.from("profiles").select(columns).ilike("full_name", pattern).limit(40),
    ]);
    const error = byUsername.error ?? byFullName.error;
    if (error) {
      if (isMissingTable(error)) {
        res.status(503).json({ ok: false, error: { code: "UNAVAILABLE", message: "Profile search is unavailable until migration 019 is applied." } });
        return;
      }
      serverError(res, error, "mobile-users");
      return;
    }
    const matches = new Map<string, SearchRow>();
    for (const row of [...(byUsername.data ?? []), ...(byFullName.data ?? [])]) {
      matches.set(row.id as string, row as unknown as SearchRow);
    }
    const users = [...matches.values()]
      .filter((row) => canView(row, viewer.id))
      .slice(0, 20)
      .map((row) => ({
        id: row.id,
        fullName: (row.full_name ?? "").trim() || "Student",
        username: row.username,
        avatarUrl: profileMediaPublicUrl(row.avatar_path),
        plan: row.plan ?? null,
        role: row.role ?? null,
      }));

    res.setHeader("Cache-Control", "private, no-store");
    const body = { ok: true as const, data: { users } };
    mobileUsersResponseSchema.parse(body);
    res.json(body);
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;