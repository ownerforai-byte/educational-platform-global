# Mobile API — progress & quiz-history family (mobile-v1)

**Owner:** Wave 3 Cluster A worker · **Status:** live contract
**Scope:** the eleven native progress screens — `/dashboard` `/progress`
`/report-card` `/streaks` `/achievements` `/leaderboard` `/certificates`
`/analytics` `/bookmarks` `/practice/history` `/ai-quiz/history`.
**Rule:** additive only. Every user-data route DELEGATES to the existing
website controller (`backend/src/api/user/progress.controller.ts`,
`bookmarks.controller.ts`, `backend/src/api/ai/quiz-history.controller.ts`,
`backend/src/api/social/leaderboard.controller.ts`) through an Express
router-as-handler adapter that adds the shared `{ ok, data }` envelope and,
for lists, the shared cursor pagination. No controller logic is duplicated;
auth, validation, shaping and "not migrated" degradation stay in the source
controllers. The one NEW read is the syllabus catalogue (below).

## Access tiers (mirror `frontend/lib/core/navigation.ts` minLevel)

| Route group | Gate | Website sections |
|---|---|---|
| `journey`, `catalog`, `bookmarks` | `requireAuth` + `requireTier("member")` | /progress /dashboard /streaks /achievements /bookmarks (member) |
| `quiz-history`, `leaderboard` | `requireAuth` + `requireTier("plus")` | /ai-quiz/history /practice/history /leaderboard /certificates /report-card (plus); /analytics gates **pro** client-side, same as the web |

Unauthenticated → 401; below-tier → 403. Auth-gated responses are never
publicly CDN-cached (`Cache-Control: private, no-store`). Error bodies
(status ≥ 400) pass through in the controller's original shape.

## Endpoints

### `GET /api/mobile/progress/journey`
Delegates `GET /api/progress`. Already-enveloped `{ ok, data: JourneyRow[] }`
passes through unchanged (same rows `useJourney()` reads).

### `POST /api/mobile/progress/journey`
Delegates `POST /api/progress` (journey `{classSlug,subjectSlug,unitSlug,topicSlug,status?}`
with `status` = `started`, `completed`, or `not_completed`; or legacy
`{topicId|topic_id,completed}`). The returned row is enveloped; the
controller's 400/503 (`PROGRESS_NOT_MIGRATED`) shapes pass through.

### `GET /api/mobile/progress/catalog`
The full syllabus catalogue the website merges client-side
(`frontend/features/progress/catalog.ts::buildProgressCatalog` over the static
`SYLLABUS`). Native has no static catalogue, so this reads the same
`classes` / `subjects` / `chapters` / `topics` tables the website content
routes and `/api/mobile/syllabus` + `/api/mobile/units` already read, through
the shared content cache. Class slugs are emitted as the website **track
slugs** (`class-11` → `class-11-notes`) so journey rows key onto the catalogue
unchanged. Curriculum order is preserved (`order` columns).

```json
{
  "ok": true,
  "data": {
    "classes": [
      {
        "slug": "class-11-notes",
        "name": "Class 11 Notes",
        "subjects": [
          {
            "slug": "physics",
            "name": "Physics",
            "units": [
              {
                "slug": "kinematics",
                "title": "Kinematics",
                "topics": [{ "slug": "speed", "title": "Speed and Velocity" }]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

### `GET /api/mobile/progress/quiz-history?limit=&cursor=`
Delegates `GET /api/ai-quiz-history` with the controller's own **200-row cap**
forced (the website analytics window), then cursor-pages that window:

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "…", "title": "…", "classSlug": "class-11-notes",
        "subjectSlug": "physics", "topic": "Kinematics",
        "difficulty": "easy", "format": "mcq",
        "answered": 5, "correct": 4, "scorePct": 80,
        "createdat": "2026-11-01T10:00:00.000Z"
      }
    ],
    "nextCursor": "eyJhbmNob3IiOiIyIn0",
    "migrated": true
  }
}
```

`migrated: false` → the `quiz_history` table is not deployed yet (empty list,
not an error). Rows keep the controller's shaping (`scorePct` computed from
counts when null; `createdat` spelling preserved).

### `GET /api/mobile/progress/quiz-history/:id`
Delegates `GET /api/ai-quiz-history/:id` — full quiz with `questions[]`,
enveloped. Unknown id → the controller's 404 `{ error: "Quiz not found" }`.

### `POST /api/mobile/progress/quiz-history`
Delegates the save route (same zod payload, attempt claiming and verification
rules). Result `{ saved, migrated, verified? }` enveloped.

### `DELETE /api/mobile/progress/quiz-history/:id` · `DELETE /api/mobile/progress/quiz-history`
Delete one / clear all. `{ deleted | cleared, migrated }` enveloped.

### `GET /api/mobile/progress/bookmarks?folder=&limit=&cursor=`
Delegates `GET /api/bookmarks` (folder filter forwarded) and cursor-pages the
`data` array. Items keep the raw row shape:
`{ id, resource_id, folder, notes, created_at, resources: { title, type, topic_id } | null }`.

### `POST /api/mobile/progress/bookmarks`
Delegates the idempotent upsert (`{ resource_id, folder?, notes? }`). New row →
201 enveloped; duplicate conflict → the controller's `200 { ok: true }`.

### `DELETE /api/mobile/progress/bookmarks/:id`
`{ success: true }` enveloped; foreign/missing id → 404.

### `GET /api/mobile/progress/leaderboard?range=week|month|all`
Delegates `GET /api/leaderboard`. The full server payload is enveloped
unchanged: `entries[]` (masked names, competition ranks), `you`, `totals`,
`rule` (the server's XP numbers), `mode`, `range`, `cohort` (medians +
percentile only), `migrated`, `formatKnown`. The native leaderboard and the
analytics cohort card print these numbers verbatim — never a client copy.

### `GET /api/mobile/progress/leaderboard/history`
Delegates `GET /api/leaderboard/history` — `{ points: [{date,xp,sets,answered}], migrated }`
enveloped (the XP-trend chart source).

## Device-local sections (no endpoint, by website parity)

- **Streaks** (`/streaks`, dashboard/report-card/achievements streak): the
  website keeps the streak in account-scoped `localStorage`
  (`frontend/lib/streaks/index.ts`). Native mirrors it in the encrypted
  personal store (`ui/screens/streaks/local/StreakStore.kt`).
- **Practice history** (`/practice/history`): the website page reads the
  device practice log (`frontend/features/practice/history.ts`,
  `neb-practice-log:v1`, 80-attempt cap) — NOT `/api/practice-history`
  (which logs textbook-solution attempts, a different surface). Native mirrors
  the device log in `ui/screens/practicehistory/local/PracticeLogStore.kt`.
  Completed sets mirror to quiz history via `POST …/quiz-history` exactly like
  `finishPracticeSet`.

## Pagination convention

Unchanged from `docs/api/mobile-pyqs-formulas.md`: `?limit=&cursor=`, `limit`
clamped to 50, cursor opaque (base64url `{anchor}` = next index into the
controller's deterministic newest-first list), `nextCursor: null` ends the
list. Reference: `backend/src/api/mobile/pagination.ts`.

## Contracts & tests

| Artifact | Path |
|---|---|
| Route family + local zod catalogue schema | `backend/src/api/mobile/progress.ts` |
| Integration tests (24) | `backend/tests/integration/mobile-progress.test.ts` |
| Mount (orchestrator) | `backend/src/api/mobile/index.ts`: `mobileRouter.use("/progress", progressRouter);` |

The catalogue/page zod schemas live in `progress.ts` until the orchestrator
centralizes them into `contracts/public-schemas.ts` (additive snippets
reported in the worker checkpoint).