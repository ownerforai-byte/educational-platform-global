/**
 * Prometheus metrics (architecture phase 6 — observability).
 *
 * - `metricsMiddleware` records request count + latency per method / route
 *   template / status class (route templates, never raw URLs, to keep label
 *   cardinality bounded).
 * - `metricsHandler` serves `GET /metrics`. In production it requires
 *   `Authorization: Bearer $METRICS_TOKEN`; without a token configured the
 *   endpoint is disabled (404) so it can never leak publicly by accident.
 */
import type { NextFunction, Request, Response } from "express";
import client from "prom-client";
import { isProductionEnv } from "../config/env.js";

export const registry = new client.Registry();
registry.setDefaultLabels({ service: process.env.OTEL_SERVICE_NAME || "rn-backend" });
client.collectDefaultMetrics({ register: registry });

const httpRequests = new client.Counter({
  name: "http_requests_total",
  help: "HTTP requests",
  labelNames: ["method", "route", "status"] as const,
  registers: [registry],
});

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request latency",
  labelNames: ["method", "route", "status"] as const,
  buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [registry],
});

export const jobsProcessed = new client.Counter({
  name: "jobs_processed_total",
  help: "Background jobs processed",
  labelNames: ["queue", "outcome"] as const,
  registers: [registry],
});

export const cacheLookups = new client.Counter({
  name: "cache_lookups_total",
  help: "Hot-cache lookups",
  labelNames: ["layer", "result"] as const,
  registers: [registry],
});

function routeLabel(req: Request): string {
  const tmpl = (req.route as { path?: string } | undefined)?.path;
  if (typeof tmpl === "string") return `${req.baseUrl ?? ""}${tmpl}`;
  return "unmatched";
}

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (req.path === "/metrics") return next();
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    const labels = {
      method: req.method,
      route: routeLabel(req),
      status: `${Math.floor(res.statusCode / 100)}xx`,
    };
    httpRequests.inc(labels);
    end(labels);
  });
  next();
}

export async function metricsHandler(req: Request, res: Response): Promise<void> {
  const token = process.env.METRICS_TOKEN?.trim();
  if (isProductionEnv()) {
    if (!token || req.get("authorization") !== `Bearer ${token}`) {
      res.status(404).end();
      return;
    }
  }
  res.setHeader("Content-Type", registry.contentType);
  res.setHeader("Cache-Control", "no-store");
  res.end(await registry.metrics());
}
