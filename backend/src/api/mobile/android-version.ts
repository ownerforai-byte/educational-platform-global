import { Router } from "express";
import { mobileAndroidVersionResponseSchema } from "../contracts/public-schemas.js";

/**
 * GET /api/mobile/android-version — update-prompt payload for the native
 * Android client (android-native/.../core/update/AppUpdateChecker.kt).
 *
 * The client calls this pre-login at cold start, fire-and-forget and
 * fail-open: any non-2xx / unparseable body / blank downloadUrl /
 * `latestVersionCode <= installed` means "no dialog". It accepts either
 * this wrapped `{ ok, data }` shape (the /api/mobile convention) or a flat
 * object with the same fields.
 *
 * CONFIG — env vars are the sole source of truth (UPPER_SNAKE,
 * feature-prefixed, mirroring the AI_, DIAGRAM_ and STORAGE_ vars
 * elsewhere in backend/src, and the ANDROID_PACKAGE_ID naming in
 * backend/src/lib/app-requirements.ts). Read per-request from
 * `process.env`, like the other direct `process.env` readers in the
 * backend (e.g. ai/media/diagram-search.ts), so an env change needs no
 * code change.
 *
 * - ANDROID_LATEST_VERSION_CODE — integer versionCode of the newest
 *   shipped Android build. Unset / blank / malformed / negative → 58
 *   (SAFE_DEFAULT_LATEST_VERSION_CODE).
 * - ANDROID_FORCE_UPDATE — "1" | "true" | "yes" (case-insensitive,
 *   trimmed — the `truthy` convention in backend/src/config/schema.ts)
 *   → true; anything else (incl. unset) → false.
 * - ANDROID_DOWNLOAD_URL — where the prompt sends the user. Unset or not
 *   a parseable absolute URL → "" (client fail-open: no prompt). NEVER
 *   defaulted to an invented URL. To point at the Play listing, set it to
 *   the canonical listing the website already uses —
 *   `PLAY_STORE_URL` in frontend/components/layout/footer.tsx
 *   (https://play.google.com/store/apps/details?id=com.ravikisan.platform;
 *   the package id matches ANDROID_PACKAGE_ID in app-requirements.ts) —
 *   or to a direct APK URL.
 * - ANDROID_UPDATE_MESSAGE — optional prompt text. Unset / blank → null
 *   (client falls back to its default copy).
 *
 * SAFE DEFAULTS: with nothing configured this route is a no-op —
 * latestVersionCode 58 is <= the current shipped app, forceUpdate false,
 * downloadUrl "", message null — so deploying it can never spuriously
 * prompt (or force-update) anyone. Publishing an update is purely an
 * ops action: set ANDROID_LATEST_VERSION_CODE (+ ANDROID_DOWNLOAD_URL).
 *
 * AUTH: public, no middleware — matching the other public mobile GETs
 * (/home and /requirements in ./index.ts, and notes.ts / units.ts /
 * syllabus.ts, none of which use requireAuth). The plus-tier pair
 * (pyqs.ts, formulas.ts) is gated because it serves paid content; this
 * payload is identical for every user and the client checks pre-login,
 * so gating it would just re-break the pre-login call. The client
 * documents the same decision ("this endpoint is public (no auth, no
 * attestation needed)").
 *
 * CACHE: `public, max-age=300`, matching /home and /requirements in
 * ./index.ts. The payload is user-independent and env-driven (changes
 * only on redeploy), so a 5-minute public cache is safe; worst case a
 * force-update flag takes up to 5 minutes to reach a client that
 * already cached it — acceptable for a cold-start-only check.
 *
 * ADDITIVE: no existing /api/* response shape is touched.
 */
const router = Router();

/**
 * No-op default: <= the current shipped Android versionCode (58), so the
 * client's `latestVersionCode > installed` gate stays closed until an
 * operator configures ANDROID_LATEST_VERSION_CODE.
 */
export const SAFE_DEFAULT_LATEST_VERSION_CODE = 58;

function parseLatestVersionCode(raw: string | undefined): number {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return SAFE_DEFAULT_LATEST_VERSION_CODE;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return SAFE_DEFAULT_LATEST_VERSION_CODE;
  return Math.trunc(value);
}

function parseForceUpdate(raw: string | undefined): boolean {
  // Same truthy set as `truthy` in backend/src/config/schema.ts.
  const value = raw?.trim().toLowerCase() ?? "";
  return value === "1" || value === "true" || value === "yes";
}

function parseDownloadUrl(raw: string | undefined): string {
  const value = raw?.trim() ?? "";
  if (!value) return "";
  try {
    // Parseable absolute URLs only (https Play/APK links, market://, …);
    // a malformed operator value degrades to "" (no prompt) instead of
    // sending every client to a broken intent.
    new URL(value);
    return value;
  } catch {
    return "";
  }
}

function parseMessage(raw: string | undefined): string | null {
  const value = raw?.trim() ?? "";
  return value ? value : null;
}

/**
 * Build the update payload from an env-shaped record (defaults to
 * `process.env`, read per call). Malformed values always degrade to the
 * safe no-op instead of throwing — this endpoint must never 500 the
 * client's cold-start check.
 */
export function buildAndroidVersionInfo(
  source: NodeJS.ProcessEnv = process.env,
): {
  latestVersionCode: number;
  forceUpdate: boolean;
  downloadUrl: string;
  message: string | null;
} {
  return {
    latestVersionCode: parseLatestVersionCode(source.ANDROID_LATEST_VERSION_CODE),
    forceUpdate: parseForceUpdate(source.ANDROID_FORCE_UPDATE),
    downloadUrl: parseDownloadUrl(source.ANDROID_DOWNLOAD_URL),
    message: parseMessage(source.ANDROID_UPDATE_MESSAGE),
  };
}

router.get("/", (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  const body = { ok: true as const, data: buildAndroidVersionInfo() };
  mobileAndroidVersionResponseSchema.parse(body);
  res.json(body);
});

export default router;
