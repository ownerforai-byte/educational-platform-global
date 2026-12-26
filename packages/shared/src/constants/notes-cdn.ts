/**
 * Single source of truth for the Cloudflare R2 + CDN notes delivery layer.
 *
 * Override the custom CDN hostname at build/runtime with
 * `NEXT_PUBLIC_NOTES_CDN_BASE_URL` (no trailing slash). Never place any R2
 * access keys, account IDs, or API tokens in this module.
 */

const DEFAULT_NOTES_CDN_BASE_URL = "https://notes.harindrasah.com.np";

function normalizeBaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  return trimmed.length > 0 ? trimmed : DEFAULT_NOTES_CDN_BASE_URL;
}

export const NOTES_CDN_BASE_URL: string = normalizeBaseUrl(
  typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_NOTES_CDN_BASE_URL : undefined,
);

export const NOTES_MANIFEST_SCHEMA_VERSION = 1;
export const NOTES_MEDIA_CACHE_CAP_BYTES = 50 * 1024 * 1024; // 50 MB LRU cap
export const NOTES_FETCH_TIMEOUT_MS = 10_000;
export const NOTES_FETCH_MAX_RETRIES = 3;
export const NOTES_FETCH_BASE_BACKOFF_MS = 400;

export const NOTES_IMMUTABLE_CACHE_CONTROL =
  "public, max-age=31536000, immutable";
export const NOTES_MANIFEST_CACHE_CONTROL =
  "public, max-age=300, s-maxage=600, stale-while-revalidate=86400, stale-if-error=604800";
