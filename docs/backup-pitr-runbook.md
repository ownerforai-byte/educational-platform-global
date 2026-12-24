# Backup, PITR & Disaster Recovery Runbook

> **Scope:** Authoritative Supabase Postgres database + Cloudflare R2 content store.
> **Security rule:** Never place connection strings, service-role keys, or access tokens in this file or in git.

## 1. Supabase Postgres — Point-in-Time Recovery (PITR) & WAL Archiving

1. In the **Supabase Dashboard** → **Database** → **Backups** → **Point-in-Time Recovery**:
   - Enable PITR (requires Pro plan or self-managed Postgres WAL archiving).
   - Set retention window to at least **7 days** (recommended: 14 days for exam seasons).
2. Confirm WAL archiving status via SQL:
   ```sql
   SHOW archive_mode;
   SELECT archived_count, last_archived_wal, last_archived_time
   FROM pg_stat_archiver;
   ```
3. To recover a hard-deleted row:
   - Identify the UTC timestamp immediately prior to deletion from application logs / audit table.
   - Restore to a **new branch/database** (never overwrite production directly) at that target timestamp.
   - Export only the missing rows and re-insert them into production inside a transaction.

## 2. Cross-Region `pg_basebackup` (Secondary Region)

Schedule a nightly encrypted backup job running from a secured CI runner or backup VM (with secrets injected via environment variables):

```bash
set -euo pipefail
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_DIR="/var/backups/postgres/${STAMP}"
mkdir -p "${OUT_DIR}"

# Requires PGHOST, PGPORT, PGUSER, PGPASSWORD (replication role) in env
pg_basebackup \
  --pgdata="${OUT_DIR}" \
  --format=tar \
  --gzip \
  --wal-method=stream \
  --checkpoint=fast \
  --progress

# Encrypt & ship to secondary-region bucket (e.g. R2/GCS/S3 in another region)
# aws s3 cp "${OUT_DIR}/base.tar.gz" "s3://${SECONDARY_BUCKET}/pg/${STAMP}/base.tar.gz" --sse AES256
```

## 3. Cloudflare R2 — Object Versioning, Lifecycle & Content-Addressed Dedupe

- **Content-addressed dedupe (implemented in `backend/src/storage/r2.ts`):**
  - Use `r2ContentAddressedUpload(body, contentType)` for identical curriculum payload re-uploads.
  - Objects are keyed by `cas/<sha256>` and checked with `HeadObjectCommand` before upload, preventing duplicate storage of the 8,000+ curriculum payloads.
- **Bucket settings (Cloudflare Dashboard → R2 → Bucket → Settings):**
  - Enable **Object Versioning** (or Infrequent Access lifecycle transitions).
  - Add a **Lifecycle Rule**: transition objects older than **90 days** under `archive/` or `chat-history/` to **Infrequent Access** storage class; expire non-current versions after **30 days**.

## 4. Quarterly Restore Drill (Checklist)

1. Provision an isolated disposable Postgres instance (never prod).
2. Download the latest encrypted `base.tar.gz` and `pg_wal.tar.gz` from the secondary-region bucket.
3. Extract into Postgres `PGDATA`, configure `restore_command` and `recovery_target_time`, and start Postgres.
4. Verify:
   - Row counts on `profiles`, `user_state`, `feature_flags`, and `curriculum_embeddings`.
   - Application health endpoint returns `200 OK` against the restored clone.
   - `pg_stat_archiver` shows no stalled WALs.
5. Record the drill date, RTO (target < 30 min), and RPO (target < 5 min) in internal ops notes, then destroy the clone.
