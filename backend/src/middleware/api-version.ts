import type { NextFunction, Request, Response } from "express";

/**
 * Versioned gateway prefix (architecture phase 2).
 *
 * `/api/v1/*` is the stable, versioned contract surface; it maps onto the
 * existing `/api/*` router so web, Android and legacy clients share one set of
 * handlers. The rewrite runs FIRST and updates both `url` and `originalUrl`,
 * so every prefix-sensitive middleware (rate-limit tiers, native-client
 * enforcement, logging) sees the canonical `/api/...` path — `/api/v1/auth/login`
 * gets exactly the same auth-tier limit as `/api/auth/login`.
 *
 * `/api/v2/*` is untouched (it is a real router).
 */
const V1_PREFIX = "/api/v1";

export function apiVersion(req: Request, res: Response, next: NextFunction): void {
  const url = req.url;
  if (url === V1_PREFIX || url.startsWith(`${V1_PREFIX}/`) || url.startsWith(`${V1_PREFIX}?`)) {
    const rest = url.slice(V1_PREFIX.length);
    const canonical = `/api${rest.startsWith("/") ? rest : `/${rest}`}`;
    req.url = canonical;
    req.originalUrl = canonical;
    res.setHeader("X-Api-Version", "v1");
  }
  next();
}
