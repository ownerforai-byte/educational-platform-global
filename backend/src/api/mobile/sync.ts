import { Router, Request } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth.js";
import { supabaseAdmin } from "../../db/supabase";
import { serverError } from "../../middleware/error-handler";
import { sendError } from "../../lib/response.js";
import { z } from "zod";
import { loadUserStateFromR2, saveUserStateToR2 } from "../../services/user-state-r2.js";

/**
 * POST /api/mobile/sync — merge offline changes with server state.
 *
 * The offline queue pattern: an Android app collects changes (create/update/delete)
 * while offline, then POSTs them all at once when connectivity returns. The server
 * merges them with the current state using a "newest edit wins" strategy (compare
 * client and server timestamps), then returns the merged state for the client to
 * reconcile locally.
 *
 * Optimistic concurrency: the client sends the baseVersion it last read. If the
 * server version has changed, we return 409 Conflict with both versions so the
 * client can retry with a fresh read and re-apply its local edits.
 *
 * REUSE (docs/api/mobile-syllabus-notes.md): this route wraps the existing
 * /api/user-state/:namespace endpoint. No new tables; it uses the same
 * user_state table the website's offline sync uses.
 */
const router = Router();

// ── Types ───────────────────────────────────────────────────────────────────

interface Change {
  id: string;
  action: "create" | "update" | "delete";
  data?: unknown;
  timestamp: number;
}

interface SyncRequestBody {
  namespace: string;
  baseVersion: number;
  changes: Change[];
}

interface ConflictRecord {
  id: string;
  clientVersion: { timestamp: number };
  serverVersion: { timestamp: number };
  resolution: "client_won" | "server_won";
  reason: string;
}

interface SyncResponseBody {
  success: boolean;
  baseVersion: number;
  mergedState: Record<string, unknown>;
  conflicts: ConflictRecord[];
  syncAt: number;
}

// ── Validation ───────────────────────────────────────────────────────────────

const NAMESPACE_RE = /^[a-z0-9_-]{1,64}$/;

const changeSchema = z.object({
  id: z.string().min(1).max(256),
  action: z.enum(["create", "update", "delete"]),
  data: z.unknown().optional(),
  timestamp: z.number().int().min(0),
});

const syncRequestSchema = z.object({
  namespace: z.string().regex(NAMESPACE_RE),
  baseVersion: z.number().int().nonnegative(),
  changes: z.array(changeSchema).max(1000),
});

function validNamespace(value: unknown): value is string {
  return typeof value === "string" && NAMESPACE_RE.test(value);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Read the current user state row for a namespace.
 * Returns null if the row doesn't exist (version 0).
 */
async function readState(
  userId: string,
  namespace: string,
): Promise<{ payload: Record<string, unknown>; version: number } | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("user_state")
      .select("payload, version")
      .eq("user_id", userId)
      .eq("namespace", namespace)
      .maybeSingle();

    if (error) throw error;
    if (data) return data as { payload: Record<string, unknown>; version: number };
  } catch (err) {
    const r2 = await loadUserStateFromR2(userId, namespace).catch(() => null);
    if (r2 && r2.payload && typeof r2.payload === "object" && !Array.isArray(r2.payload)) {
      return { payload: r2.payload as Record<string, unknown>, version: r2.version };
    }
    throw err;
  }
  const r2 = await loadUserStateFromR2(userId, namespace).catch(() => null);
  if (r2 && r2.payload && typeof r2.payload === "object" && !Array.isArray(r2.payload)) {
    return { payload: r2.payload as Record<string, unknown>, version: r2.version };
  }
  return null;
}

/**
 * Merge client changes into the current server state using "newest wins".
 * Returns the merged state and a list of conflicts detected.
 */
function mergeChanges(
  serverState: Record<string, unknown>,
  clientChanges: Change[],
): {
  merged: Record<string, unknown>;
  conflicts: ConflictRecord[];
} {
  const merged = { ...serverState };
  const conflicts: ConflictRecord[] = [];

  for (const change of clientChanges) {
    const { id, action, data, timestamp } = change;

    if (action === "create" || action === "update") {
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        // Invalid data shape — skip with silent error (should have been validated)
        continue;
      }

      const existing = serverState[id];
      if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
        // No conflict: item doesn't exist on server or has wrong shape
        // Treat as insert on server
        if (action === "create" || action === "update") {
          merged[id] = { ...(data as Record<string, unknown>), _syncedAt: timestamp };
        }
        continue;
      }

      // Existing item: check server timestamp
      const serverTimestamp = (existing as Record<string, unknown>)._clientTimestamp;
      if (typeof serverTimestamp === "number") {
        if (timestamp > serverTimestamp) {
          // Client is newer → apply client version
          merged[id] = { ...(data as Record<string, unknown>), _syncedAt: timestamp };
        } else if (timestamp < serverTimestamp) {
          // Server is newer → keep server, record conflict
          conflicts.push({
            id,
            clientVersion: { timestamp },
            serverVersion: { timestamp: serverTimestamp },
            resolution: "server_won",
            reason: "server timestamp is newer",
          });
        } else {
          // Same timestamp → apply client (arbitrary but consistent)
          merged[id] = { ...(data as Record<string, unknown>), _syncedAt: timestamp };
        }
      } else {
        // No server timestamp (old data) → apply client
        merged[id] = { ...(data as Record<string, unknown>), _syncedAt: timestamp };
      }
    } else if (action === "delete") {
      if (id in merged) {
        // Check if server version is newer
        const existing = merged[id];
        if (typeof existing === "object" && existing !== null && !Array.isArray(existing)) {
          const serverTimestamp = (existing as Record<string, unknown>)._clientTimestamp;
          if (typeof serverTimestamp === "number" && serverTimestamp > timestamp) {
            // Server item is newer → keep it, record conflict
            conflicts.push({
              id,
              clientVersion: { timestamp },
              serverVersion: { timestamp: serverTimestamp },
              resolution: "server_won",
              reason: "server version is newer than delete request",
            });
            continue;
          }
        }
        // Client delete wins (item is older or no server timestamp)
        delete merged[id];
      }
    }
  }

  return { merged, conflicts };
}

// ── Endpoint ─────────────────────────────────────────────────────────────────

router.post("/", requireAuth, async (req: Request, res) => {
  try {
    // Parse and validate request
    const parseResult = syncRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return sendError(res, "Invalid sync request", 400);
    }

    const body: SyncRequestBody = parseResult.data;
    const user = (req as AuthedRequest).user;
    const now = Date.now();

    // Read current server state
    const current = await readState(user.id, body.namespace);
    const serverVersion = current?.version ?? 0;

    // Check optimistic concurrency: client baseVersion must match server version
    if (body.baseVersion !== serverVersion) {
      // Conflict: client is out of sync
      // Return current server state so client can retry with fresh data
      return res.status(409).json({
        success: false,
        baseVersion: serverVersion,
        mergedState: current?.payload ?? {},
        conflicts: body.changes.map((change) => ({
          id: change.id,
          clientVersion: { timestamp: change.timestamp },
          serverVersion: { timestamp: 0 }, // Mismatch is at version level, not item level
          resolution: "sync_mismatch",
          reason: `baseVersion mismatch: client ${body.baseVersion}, server ${serverVersion}`,
        })),
        syncAt: now,
      });
    }

    // Merge changes
    const serverState = current?.payload ?? {};
    const { merged, conflicts } = mergeChanges(serverState, body.changes);

    // Persist merged state (new version = old version + 1)
    const newVersion = serverVersion + 1;
    const updatedAt = new Date().toISOString();

    // Try to update existing row or insert if first write
    if (serverVersion > 0) {
      const { data: updated, error: updateError } = await supabaseAdmin
        .from("user_state")
        .update({ payload: merged, version: newVersion, updated_at: updatedAt })
        .eq("user_id", user.id)
        .eq("namespace", body.namespace)
        .eq("version", serverVersion)
        .select("version");

      if (updateError) throw updateError;

      if (!updated || updated.length === 0) {
        // Update failed — another sync won the race (version moved on)
        // Re-read and return current state with conflict flag
        const latest = await readState(user.id, body.namespace);
        return res.status(409).json({
          success: false,
          baseVersion: latest?.version ?? 0,
          mergedState: latest?.payload ?? {},
          conflicts: [
            {
              id: "SYNC",
              clientVersion: { timestamp: serverVersion },
              serverVersion: { timestamp: latest?.version ?? 0 },
              resolution: "sync_mismatch",
              reason: "another sync updated this namespace while this request was in flight",
            },
          ],
          syncAt: now,
        });
      }
    } else {
      // First write (no row exists) — race on (user_id, namespace) primary key
      const { error: insertError } = await supabaseAdmin.from("user_state").insert({
        user_id: user.id,
        namespace: body.namespace,
        payload: merged,
        version: newVersion,
        updated_at: updatedAt,
      });

      if (insertError) {
        // Duplicate key — another first write won
        // Re-read and return current state
        const latest = await readState(user.id, body.namespace);
        return res.status(409).json({
          success: false,
          baseVersion: latest?.version ?? 0,
          mergedState: latest?.payload ?? {},
          conflicts: [
            {
              id: "SYNC",
              clientVersion: { timestamp: 0 },
              serverVersion: { timestamp: latest?.version ?? 0 },
              resolution: "sync_mismatch",
              reason: "concurrent first write; another client synced first",
            },
          ],
          syncAt: now,
        });
      }
    }

    // Mirror merged state to Cloudflare R2
    await saveUserStateToR2(user.id, body.namespace, {
      payload: merged,
      version: newVersion,
      updatedAt,
    }).catch(() => false);

    // Success: return merged state
    return res.status(200).json({
      success: true,
      baseVersion: newVersion,
      mergedState: merged,
      conflicts,
      syncAt: now,
    } satisfies SyncResponseBody);
  } catch (err) {
    return serverError(res, err);
  }
});

export default router;
