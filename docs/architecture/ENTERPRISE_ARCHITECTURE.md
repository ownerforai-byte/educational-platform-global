# Enterprise architecture (2026-12 upgrade)

Target topology: multi-platform learning platform with type-safe contracts, an
automated content pipeline, event-driven services and a scalable data layer.
Every new piece is **opt-in by env var** — with nothing configured the platform
behaves exactly as before.

```mermaid
flowchart TD
  subgraph Clients
    WEB["Web / PWA (Next.js)"]
    AND["Native Android (Compose)"]
  end
  CF["Cloudflare edge: WAF, rate limit, cache rules (infra/cloudflare)"]
  R2["Cloudflare R2 CDN (scripts/deploy/r2-sync.mjs)"]
  BFF["Next.js server / BFF proxy (/api rewrite, /ingest rewrite)"]
  GW["Express gateway: /api/v1 → /api, request-id, headers, CORS, Redis rate limit, zod validate, tier gates, Firebase JWT"]
  DOM["Domain modules (backend/src/domains)"]
  EVT["Domain events (domains/events.ts)"]
  Q["BullMQ queues (jobs/queues.ts) → worker.ts"]
  REDIS[("Upstash Redis")]
  PG[("Supabase Postgres + pgvector")]
  LLM["LLM + embeddings providers"]
  WEB --> CF --> BFF --> GW
  AND --> CF
  CF --> R2
  GW --> DOM --> EVT --> Q
  DOM --> REDIS
  Q --> REDIS
  DOM --> PG
  DOM --> LLM
```

## Layers and where they live

| Layer | Implementation | Enable with |
|---|---|---|
| Contracts | `packages/shared/src/api/registry.ts` → `npm run contracts:generate` → `packages/shared/openapi/openapi.json`, `@rn/shared/client`, Android `data/api/generated/ContractDtos.kt`; CI `contracts.yml` | always on |
| Frontend contract client | `frontend/lib/api/contract-client.ts` (generated client bound to `apiFetch`) | always on |
| Versioned gateway | `backend/src/middleware/api-version.ts` (`/api/v1/*` canonicalised to `/api/*` before every other middleware) | always on |
| Request validation | `backend/src/middleware/validate.ts` | per route |
| Distributed rate limit | `middleware/rateLimitStore.ts` `RedisStore` (precedence `REDIS_URL` → Upstash REST → memory) | `REDIS_URL` |
| Domain modules + events | `backend/src/domains/*`, `domains/events.ts` | always on |
| Hot cache | `backend/src/lib/distributed-cache.ts` (L1 LRU + L2 Redis) | `REDIS_URL` |
| Async jobs | `backend/src/jobs/{queues,handlers}.ts`, `backend/src/worker.ts` (`npm run worker`) | `REDIS_URL` (inline fallback otherwise) |
| Vector RAG | migration `044_curriculum_embeddings.sql` (1024-dim), `backend/src/ai/vector-retrieval.ts`, `npm run rag:embed`, workflow `rag-embeddings.yml` | `RAG_VECTOR_ENABLED=true` + `VOYAGE_API_KEY` (`voyage-4-large`) |
| Structured logs | `backend/src/lib/logger.ts` (pino JSON, redaction) | always on; `LOG_LEVEL` |
| Metrics | `backend/src/lib/metrics.ts` → `GET /metrics` | `METRICS_TOKEN` in prod |
| Tracing | `backend/src/telemetry.ts` (OTel auto-instrumentation) | `OTEL_EXPORTER_OTLP_ENDPOINT` |
| Product analytics | `frontend/providers/analytics-provider.tsx` (PostHog via `/ingest`) | `NEXT_PUBLIC_POSTHOG_KEY` |
| Edge | `infra/cloudflare/main.tf` (WAF, edge rate limit, cache rules, R2 bucket) | `terraform apply` |
| Local stack | `infra/docker/docker-compose.yml` (backend + worker + redis + frontend) | `docker compose up` |

## Rollout checklist

1. Apply migration 044 (`node backend/scripts/migrate.mjs`), then `npm run rag:embed -- --dry-run`, then a real run.
2. Create an Upstash Redis database; set `REDIS_URL` on the API and deploy the worker (Cloud Run: `node dist/worker.js`).
3. Set `METRICS_TOKEN` and point Prometheus/Grafana Agent at `/metrics`; optionally set `OTEL_EXPORTER_OTLP_ENDPOINT`.
4. Set `NEXT_PUBLIC_POSTHOG_KEY` on Vercel.
5. `terraform apply` in `infra/cloudflare` once the zone is proxied through Cloudflare.

## Known follow-ups

- `searchCurriculum()` is available but not yet blended into the lexical `retrieve()` used by `AIService` (that path is synchronous); next step is a hybrid re-rank in the AI tutor domain.
- The contract registry starts with 7 endpoints; add more as their response shapes are confirmed.
- Android does not consume `ContractDtos.kt` yet and has no PostHog SDK; migrate DTOs screen by screen.
- Stripe webhooks: no payment backend exists today; the `webhooks` queue is reserved for it.
