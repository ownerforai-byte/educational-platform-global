# infra/

Optional Docker packaging. Production today is **Vercel (frontend)** + **Firebase Cloud Functions (backend)** + **Supabase**.

| Path | Purpose |
|------|---------|
| `docker/Dockerfile.frontend` | Multi-stage Next.js image |
| `docker/Dockerfile.backend` | Multi-stage Express image |
| `docker/docker-compose.yml` | Local frontend + backend + BullMQ worker + Redis |
| `cloudflare/main.tf` | Cloudflare WAF, edge rate limit, cache rules, R2 bucket (Terraform) |

See `docs/architecture/ENTERPRISE_ARCHITECTURE.md` for how these fit together.

```bash
# from repo root
docker compose -f infra/docker/docker-compose.yml up --build
```

Requirements: Docker Desktop (or Engine) with BuildKit. Provide `backend/.env` (and frontend public env at build time as needed). Do not commit secrets.
