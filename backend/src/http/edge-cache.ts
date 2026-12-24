/**
 * Edge cache helpers for Cloudflare cache-tags and versioned ETags.
 * Setting deterministic `Cache-Tag` + `ETag` lets a single content edit purge
 * only affected objects in seconds instead of waiting for TTL expiry.
 */
import { createHash } from "node:crypto";
import type { Request, Response } from "express";

export interface EdgeCacheOptions {
  /** Cloudflare cache tags (max 128 chars each, alphanumeric + colon/hyphen). */
  tags?: string[];
  /** Browser max-age in seconds (default 60). */
  maxAge?: number;
  /** Edge s-maxage in seconds (default 3600). */
  sMaxAge?: number;
  /** stale-while-revalidate window in seconds (default 86400). */
  staleWhileRevalidate?: number;
  /** Optional content revision appended to the ETag seed. */
  revision?: number | string;
}

export function buildVersionedEtag(
  payload: string | Buffer,
  revision?: number | string,
): string {
  const hash = createHash("sha256")
    .update(revision !== undefined ? `${revision}:` : "")
    .update(payload)
    .digest("hex")
    .slice(0, 24);
  return `"${hash}"`;
}

/**
 * Apply Cloudflare `Cache-Tag`, `Cache-Control`, and versioned `ETag` headers.
 * Returns `true` when the request matched `If-None-Match` and a `304` was sent.
 */
export function applyEdgeCacheHeaders(
  req: Request,
  res: Response,
  payload: string | Buffer,
  options: EdgeCacheOptions = {},
): boolean {
  const maxAge = options.maxAge ?? 60;
  const sMaxAge = options.sMaxAge ?? 3600;
  const swr = options.staleWhileRevalidate ?? 86400;
  const etag = buildVersionedEtag(payload, options.revision);

  res.setHeader("ETag", etag);
  res.setHeader(
    "Cache-Control",
    `public, max-age=${maxAge}, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`,
  );

  if (options.tags && options.tags.length > 0) {
    const cleanTags = options.tags
      .map((t) => t.trim().replace(/[^a-zA-Z0-9:_-]/g, "-").slice(0, 128))
      .filter(Boolean);
    if (cleanTags.length > 0) {
      res.setHeader("Cache-Tag", cleanTags.join(","));
    }
  }

  const ifNoneMatch = req.headers["if-none-match"];
  if (typeof ifNoneMatch === "string" && ifNoneMatch.trim() === etag) {
    res.status(304).end();
    return true;
  }
  return false;
}
