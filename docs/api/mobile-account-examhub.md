# Mobile API — Account & exam hub (mobile-v1)

**Owner:** Wave 3 cluster E (account & aggregation + exam hub) · **Status:** live contract
**Rule:** additive only, REUSE first. The account reads wrap the SAME endpoints
the website already calls; the exam hub is a navigation/aggregation surface over
the EXISTING practice + PYQ + countdown endpoints — nothing is duplicated.

## Families

### 1. Billing + Credits — `GET /api/mobile/credits`

The website's `/billing` (`components/study/billing-view.tsx`) and `/credits`
(`app/(app)/credits/page.tsx`) both call the SAME two reads
(`frontend/lib/api/credits.ts`): `getUserCredits()` → `/api/user/me` and
`getUserTransactions()` → `/api/user/credits/transactions`. This thin adapter
folds them into ONE mobile-v1 envelope so the native client makes one call.

- **Reuse:** identical DB reads to `backend/src/api/user/profile.controller.ts`
  (`ensureDailyCredits`, `getProfileById`, `listPremiumRequests`,
  `listCreditTransactions`). No new data source, no writes.
- **Access:** `/billing` and `/credits` are `minLevel: "member"`
  (`frontend/lib/core/navigation.ts`) → `requireAuth` (any signed-in account).
  Per-user financial data → `Cache-Control: private, no-store`.

```json
{
  "ok": true,
  "data": {
    "info": {
      "id": "u1", "email": "asha@test.com", "fullName": "Asha Student",
      "role": "member", "plan": "member", "credits": 42, "dailyPool": 4,
      "creditsLimit": 100, "premiumStatus": false, "premiumApprovedAt": null,
      "pendingRequests": [{ "id": "p1", "status": "PENDING", "created_at": "…" }]
    },
    "transactions": [
      { "id": "t1", "user_id": "u1", "actor_id": null, "amount": -1,
        "type": "SPEND", "reason": "Content unlock", "reference_id": "ref1",
        "created_at": "2026-11-02T00:00:00Z" }
    ]
  }
}
```

Native presentation parity:
- **/credits** renders the spark meters + account status (tier label/tagline from
  the access ladder, Veer allowance from `AI_SPARK_LIMITS`) + Spark History.
- **/billing** renders balance/plan/ledger cards + receipt history. Receipts are
  the PURE ledger reader `frontend/features/billing/index.ts`
  (`buildReceipts`/`summarizeLedger`) ported field-for-field to Kotlin
  (`ui/screens/billing/BillingLedger.kt`): newest-first, `GRANT`→"Spark grant",
  `SPEND`→"Content unlock", `ADJUST`→"Adjustment", reason overrides label.
- Unlimited content for pro/owner (`dailyPool: null`).

### 2. Find Students — `GET /api/mobile/users?q=`

The website's `/users` page calls `searchUsers(q)` → `/api/users?q=`
(`frontend/lib/api/profile.ts`), served by `profile-hub.controller.ts`
`userSearch`. This adapter wraps the identical read in the mobile envelope.

- **Reuse:** same `profiles` ilike search (username + full_name), dedupe by id,
  visibility filter, slice 20. NOT a new data source.
- **Access:** `/users` is `minLevel: "member"` → `requireAuth`. Visibility matches
  the website: public → any signed-in viewer; members → signed-in; private →
  owner only. `q` trimmed/lowercased, 2–80 chars (`400 BAD_QUERY` otherwise).
  Missing profile table → `503 UNAVAILABLE`. `private, no-store`.

```json
{ "ok": true, "data": { "users": [
  { "id": "u1", "fullName": "Asha Student", "username": "asha",
    "avatarUrl": null, "plan": "member", "role": "member" }
] } }
```

Each row links to the public profile (`/profile/{username|id}`) exactly as the
website's `profilePath`.

### 3. Edit Profile — REUSE (no new endpoint)

`/profile/edit` (`features/profile/profile-edit-form.tsx`) uses the EXISTING
`/api/profile/me` (GET → `{ profile, stats, storage }`, PATCH → `{ profile }`),
`/api/profile/username-check?username=` (`{ available, reason }`), and the
independent avatar/cover media routes. The native `ClusterEApi` declares the
same existing routes; no backend route or response was changed. The native
editor mirrors the website's text fields (display name, username, bio,
location, website, visibility, extras) + dirty/save/cancel + username availability.

Profile media uses raw binary request bodies, not JSON/base64:

| Method | Existing route | Success body |
|---|---|---|
| POST | `/api/profile/me/avatar` | `{ profile, byteSize, storage }` |
| POST | `/api/profile/me/cover` | `{ profile, byteSize, storage }` |
| DELETE | `/api/profile/me/avatar` | `{ profile, storage }` |
| DELETE | `/api/profile/me/cover` | `{ profile, storage }` |

Both POSTs require `Authorization: Bearer <token>` and an `image/*` or
`application/octet-stream` content type. The server caps input at 8 MB,
validates the image signature, strips EXIF, center-crops, and stores one WebP
per slot (avatar ≤256×256 / 100 KB; cover ≤1200×400 / 300 KB). Avatar and cover
URLs and storage accounting remain independent. Native reads enforce the same
8 MB ceiling before upload, disables text Save while a media write is active,
and resolves relative `/api/profile/media?...` URLs against `API_BASE` for Coil
previews. Media writes never fall back to cached profile data.

### 4. Exam Hub — AGGREGATION of existing endpoints (no new endpoint)

`/exams`, `/exams/neb`, `/exams/cee`, `/exams/ioe` are the website's STATIC
preparation-map surfaces (`features/mock-exam/components/exam-track.tsx`):
eyebrow/title/intro + numbered steps + resource links + an academic notice. They
fetch nothing; they AGGREGATE by linking to the existing study routes. `/quiz`
is a redirect to `/practice` (`app/(app)/quiz/page.tsx`).

Native parity:
- The static track/hub content is mirrored field-for-field in
  `ui/screens/exams/ExamHubContent.kt` (pure data, JVM-tested).
- Resource links navigate to the EXISTING native surfaces (syllabus, class-hub,
  pyqs, mock-exams, planner, practice, formulas, analytics, exam-countdown).
- `ClusterEExamHubRepository` aggregates the LIVE data of those linked surfaces
  by REUSING the existing endpoints — `GET /api/mobile/exam-countdown`
  (thin-surfaces.ts), `GET /api/mobile/practice`, `GET /api/mobile/pyqs` — into
  one overview. It never re-implements the countdown calendar, the practice
  catalog, or the PYQ bank. `/quiz` forwards to the practice screen.

## Contracts & tests

| Artifact | Path |
|---|---|
| Zod schemas | `backend/src/api/mobile/cluster-e-schemas.ts` (`mobileCredits*`, `mobileUsers*`) |
| Routes | `backend/src/api/mobile/credits.ts`, `backend/src/api/mobile/users.ts` |
| Integration tests | `backend/tests/integration/mobile-credits.test.ts`, `mobile-users.test.ts` |

## Mount (orchestrator applies)

```ts
// backend/src/api/mobile/index.ts
import creditsRouter from "./credits.js";
import usersRouter from "./users.js";
mobileRouter.use("/credits", creditsRouter);
mobileRouter.use("/users", usersRouter);
```