# Backend domain modules

Modular domain services (architecture phase 3). Each folder is a **façade**
that groups existing routers and services by business domain — no files were
moved, so every existing import keeps working (same shim rule as the frontend).

| Domain | Folder | Owns |
|---|---|---|
| Curriculum & Syllabus Engine | `curriculum/` | content router, v2 router, content service, curriculum cache |
| AI Tutor & Adaptive Learning | `ai-tutor/` | AI router, `AIService`, quiz attempts, pgvector retrieval |
| Practice, Quizzes & Labs | `practice/` | practice router (exams, PYQs, tests) |
| Gamification & Streaks | `gamification/` | levels, leaderboard, badges |
| User & Subscription Manager | `users/` | auth, user, access requests, user state, credits, referrals |
| Notification & FCM Dispatcher | `notifications/` | reminders router, notification + social notification services |

Cross-domain reactions go through `events.ts` (typed in-process pub/sub);
durable side-effects are handed to BullMQ via `jobs/queues.ts#enqueue`.

**Rules for new code**
- Import another domain only through its `domains/<name>/index.ts` façade.
- Prefer `publish(event)` over calling another domain's service directly.
- When a domain is physically extracted later, move files into its folder and
  leave a one-line re-export at the old path.
