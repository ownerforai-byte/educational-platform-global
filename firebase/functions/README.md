# Firebase Cloud Functions — deploy note

## What ships from this bundle

Only the **Firestore approval bot** is exported and deployed:

- `src/jobs/approvePendingProfiles.ts` — each run finds Firestore `profiles`
  with `access_status == "PENDING"` whose `created_at` is at least 300 s
  (5 min) old and sets `access_status: "ACTIVE"`.
- Exported from `src/index.ts`:
  - `approvalBotTick` — Cloud Scheduler (`every 1 minutes`), primary trigger.
  - `approvalBotRunNow` — HTTPS manual/health trigger (POST; guarded by
    `ACCESS_BOT_RUN_KEY` + `x-access-bot-key` when set).
  - `communityBotDailyPost` — **03:00 Asia/Kathmandu (once daily)** → `POST {COMMUNITY_BOT_API_BASE}/api/community/cron/daily-public`
    (headers: `x-community-bot-cron-key` = `COMMUNITY_BOT_CRON_KEY`; same value as the backend `COMMUNITY_BOT_CRON_KEY`).
    Each run deletes previous bot feed posts and publishes one nature photo post (Google Custom Search when `GOOGLE_CSE_*` is set).

**Supabase** is storage-only for the product direction. The older Supabase
Postgres jobs (`accessBot*`, `creditsDailyReset`) are kept under
`legacy-supabase-jobs/` for reference only — they are **not** compiled or
deployed. Platform auth/profiles live on Firebase/Firestore; daily credits
safety net remains `ensureDailyCredits` on the backend API (see backend).

## Deploy commands

Run from the `firebase/` directory (project `rn01-af00b`, see `.firebaserc`).
The predeploy hook runs `npm run build` (`tsc`) automatically.

```bash
# Approval bot only (recommended)
firebase deploy --only functions:approvalBotTick,functions:approvalBotRunNow,functions:communityBotDailyPost

# Same as targeting both exports explicitly
firebase deploy --only functions

# Tail logs after deploy
firebase functions:log
```

### Remove stale remote functions (one-time)

If `accessBotTick`, `accessBotRunNow`, or `creditsDailyReset` still exist in
the Firebase console from an earlier deploy, delete them after the trim:

```bash
firebase functions:delete accessBotTick accessBotRunNow creditsDailyReset --force
```

No Supabase secrets are required for the approval bot. Optional param:
`ACCESS_BOT_RUN_KEY` for manual run endpoints.

The push-review agent now runs as a GitHub Actions workflow
(`.github/workflows/multi-agent.yml`), not as a Cloud Function.

Do not run deploys from an agent working tree unless the coordinator asks —
production deploys are performed by the integrator.