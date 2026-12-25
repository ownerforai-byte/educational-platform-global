import { Router, Request, Response } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { supabaseAdmin } from "../../db/supabase";
import { serverError } from "../../middleware/error-handler";
import { sendError, sendSuccess } from "../../lib/response.js";
import {
  deleteUserStateFromR2,
  loadUserStateFromR2,
  saveUserStateToR2,
} from "../../services/user-state-r2.js";

/**
 * /api/user-state/:namespace — the account-backed home for personal stores
 * (notes, journal, bookmarks, study goals, lab progress, SRS, streaks, prefs).
 *
 * Identity is ALWAYS the session user. Every read, write and delete is
 * explicitly scoped to `(req as AuthedRequest).user.id` and mirrored to
 * Cloudflare R2 (`user-state/{userId}/{namespace}.json`).
 */
const router = Router();

const TABLE = "user_state";
const NAMESPACE_RE = /^[a-z0-9_-]{1,64}$/;
const MAX_BYTES = 512 * 1024;

interface StateRow {
  payload: unknown;
  version: number;
  updated_at: string;
}

function validNamespace(value: unknown): value is string {
  return typeof value === "string" && NAMESPACE_RE.test(value);
}

function validPayload(value: unknown): boolean {
  if (value === null || typeof value !== "object") return false;
  // Arrays are legitimate for list-shaped stores (notes, flashcards, queues).
  try {
    return Buffer.byteLength(JSON.stringify(value), "utf8") <= MAX_BYTES;
  } catch {
    return false;
  }
}

/** Postgres unique-violation (23505) — how a lost insert race surfaces. */
function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  return e?.code === "23505" || /duplicate key value/i.test(e?.message ?? "");
}

async function readRow(userId: string, namespace: string): Promise<StateRow | null> {
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .select("payload, version, updated_at")
    .eq("user_id", userId)
    .eq("namespace", namespace)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as StateRow | null;
}

/**
 * Shared server-side read helper for internal services (e.g. AI learner context).
 * Keeps direct `supabaseAdmin` access contained inside `state.controller.ts`.
 */
export async function readUserStatePayload<T>(
  userId: string,
  namespace: string,
): Promise<T | null> {
  if (!userId || !validNamespace(namespace)) return null;
  try {
    const row = await readRow(userId, namespace);
    if (row?.payload && typeof row.payload === "object") {
      return row.payload as T;
    }
  } catch {
    /* fall through to R2 */
  }
  const r2 = await loadUserStateFromR2(userId, namespace).catch(() => null);
  if (r2?.payload && typeof r2.payload === "object") {
    return r2.payload as T;
  }
  return null;
}

async function readRowWithFallback(
  userId: string,
  namespace: string,
): Promise<{ row: StateRow | null; supabaseAvailable: boolean }> {
  try {
    const row = await readRow(userId, namespace);
    if (row) return { row, supabaseAvailable: true };
    const r2Row = await loadUserStateFromR2(userId, namespace).catch(() => null);
    if (r2Row) {
      return {
        row: { payload: r2Row.payload, version: r2Row.version, updated_at: r2Row.updatedAt },
        supabaseAvailable: true,
      };
    }
    return { row: null, supabaseAvailable: true };
  } catch (err) {
    const r2Row = await loadUserStateFromR2(userId, namespace).catch(() => null);
    if (r2Row) {
      return {
        row: { payload: r2Row.payload, version: r2Row.version, updated_at: r2Row.updatedAt },
        supabaseAvailable: false,
      };
    }
    throw err;
  }
}

router.get("/:namespace", requireAuth, async (req: Request, res: Response) => {
  try {
    const { namespace } = req.params;
    if (!validNamespace(namespace)) {
      sendError(res, "Invalid namespace", 400);
      return;
    }
    const user = (req as AuthedRequest).user;
    const { row } = await readRowWithFallback(user.id, namespace);
    sendSuccess(res, {
      namespace,
      payload: row?.payload ?? null,
      version: row?.version ?? 0,
      updatedAt: row?.updated_at ?? null,
    });
  } catch (err) {
    serverError(res, err);
  }
});

router.put("/:namespace", requireAuth, async (req: Request, res: Response) => {
  try {
    const { namespace } = req.params;
    if (!validNamespace(namespace)) {
      res.status(400).json({ error: "Invalid namespace" });
      return;
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (!validPayload(body.payload)) {
      res.status(400).json({ error: "payload must be a JSON object or array of at most 512 KB" });
      return;
    }
    const baseVersion = body.baseVersion;
    if (
      baseVersion !== undefined &&
      (!Number.isInteger(baseVersion) || baseVersion < 0)
    ) {
      res.status(400).json({ error: "baseVersion must be a non-negative integer" });
      return;
    }

    const user = (req as AuthedRequest).user;
    const userMeta = {
      email: user.email ?? "",
      role: user.role ?? null,
      plan: user.plan ?? null,
    };
    const updatedAt = new Date().toISOString();

    const mirrorToR2 = async (version: number) => {
      await saveUserStateToR2(
        user.id,
        namespace,
        {
          payload: body.payload,
          version,
          updatedAt,
        },
        userMeta,
      ).catch(() => false);
    };

    if (baseVersion !== undefined) {
      const version = baseVersion + 1;
      try {
        const { data: updated, error } = await supabaseAdmin
          .from(TABLE)
          .update({ payload: body.payload, version, updated_at: updatedAt })
          .eq("user_id", user.id)
          .eq("namespace", namespace)
          .eq("version", baseVersion)
          .select("version, updated_at");
        if (error) throw error;
        if (updated && updated.length > 0) {
          await mirrorToR2(version);
          res.json({ ok: true, namespace, version, updatedAt });
          return;
        }

        let current = await readRow(user.id, namespace);
        if (!current && baseVersion === 0) {
          const { error: insertError } = await supabaseAdmin.from(TABLE).insert({
            user_id: user.id,
            namespace,
            payload: body.payload,
            version,
            updated_at: updatedAt,
          });
          if (!insertError) {
            await mirrorToR2(version);
            res.json({ ok: true, namespace, version, updatedAt });
            return;
          }
          if (!isUniqueViolation(insertError)) throw insertError;
          current = await readRow(user.id, namespace);
        }

        res.status(409).json({
          error: "version_conflict",
          current: {
            payload: current?.payload ?? null,
            version: current?.version ?? 0,
            updatedAt: current?.updated_at ?? null,
          },
        });
        return;
      } catch (dbErr) {
        const existingR2 = await loadUserStateFromR2(user.id, namespace).catch(() => null);
        const currentVersion = existingR2?.version ?? 0;
        if (currentVersion !== baseVersion) {
          res.status(409).json({
            error: "version_conflict",
            current: {
              payload: existingR2?.payload ?? null,
              version: currentVersion,
              updatedAt: existingR2?.updatedAt ?? null,
            },
          });
          return;
        }
        const savedR2 = await saveUserStateToR2(
          user.id,
          namespace,
          {
            payload: body.payload,
            version,
            updatedAt,
          },
          userMeta,
        ).catch(() => false);
        if (!savedR2) throw dbErr;
        res.json({ ok: true, namespace, version, updatedAt });
        return;
      }
    }

    // No baseVersion: explicit last-write-wins overwrite.
    let payloadBytes = 0;
    try {
      payloadBytes = Buffer.byteLength(JSON.stringify(body.payload), "utf8");
    } catch {
      res.status(400).json({ error: "Invalid payload" });
      return;
    }
    let currentVersion = 0;
    try {
      const current = await readRow(user.id, namespace);
      currentVersion = current?.version ?? 0;
      const version = currentVersion + 1;
      const { error } = await supabaseAdmin.from(TABLE).upsert(
        {
          user_id: user.id,
          namespace,
          payload: body.payload,
          version,
          updated_at: updatedAt,
        },
        { onConflict: "user_id,namespace" },
      );
      if (error) throw error;
      await mirrorToR2(version);
      console.info(`[user-state] sync ok ns=${namespace} v=${version} bytes=${payloadBytes}`);
      res.json({ ok: true, namespace, version, updatedAt });
    } catch (dbErr) {
      const existingR2 = await loadUserStateFromR2(user.id, namespace).catch(() => null);
      const version = (existingR2?.version ?? currentVersion) + 1;
      const savedR2 = await saveUserStateToR2(
        user.id,
        namespace,
        {
          payload: body.payload,
          version,
          updatedAt,
        },
        userMeta,
      ).catch(() => false);
      if (!savedR2) throw dbErr;
      console.info(`[user-state] sync r2-fallback ns=${namespace} v=${version} bytes=${payloadBytes}`);
      res.json({ ok: true, namespace, version, updatedAt });
    }
  } catch (err) {
    serverError(res, err);
  }
});

router.delete("/:namespace", requireAuth, async (req: Request, res: Response) => {
  try {
    const { namespace } = req.params;
    if (!validNamespace(namespace)) {
      res.status(400).json({ error: "Invalid namespace" });
      return;
    }
    const user = (req as AuthedRequest).user;
    let dbErr: unknown = null;
    try {
      const { error } = await supabaseAdmin
        .from(TABLE)
        .delete()
        .eq("user_id", user.id)
        .eq("namespace", namespace);
      if (error) dbErr = error;
    } catch (err) {
      dbErr = err;
    }
    const r2Deleted = await deleteUserStateFromR2(user.id, namespace).catch(() => false);
    if (dbErr && !r2Deleted) throw dbErr;
    res.json({ ok: true });
  } catch (err) {
    serverError(res, err);
  }
});

export default router;
