# PROJECT_MAP.md — Verner EdTech Platform

Compact architecture map. Keep updated only when structure changes materially.

## Stack

| Layer | Location | Notes |
|---|---|---|
| Frontend | `frontend/` | Next.js (App Router), Tailwind, KaTeX, lucide-react |
| Backend API | `backend/` | Express + Supabase + Cloudflare R2 |
| Mobile API | `backend/src/api/mobile/` | Mounted in the `api` Cloud Function (see below) |
| Cloud Function | `firebase/functions-api/` | Bundles the mobile API; origin `https://harindrasah.com.np` |
| Android | `android-native/` | Kotlin + Jetpack Compose, Hilt, package `com.ravikisan.platform.compose` |
| Content corpus | `content/`, `backend/kb/`, `frontend/public/data/` | [CONTENT FILE] — never bulk-read; JSON manifest-indexed |

## Key entry points

- Frontend routes: `frontend/app/(app)/…`; nav registry `frontend/lib/core/navigation.ts`.
- Syllabus (source of truth for order): `frontend/lib/core/syllabus.ts` → `SYLLABUS`, `getUnitTopicEntries()`.
- Mindmap system: `frontend/features/mindmap/` — `queries.ts` (imported vs syllabus-built trees), `topic-map-builder.ts`, `classification-tree.ts` (`buildClassificationTree` topic-level, `buildUnitClassificationTree` unit-level), `components/mindmap-interface.tsx` (interactive SVG canvas).
- Formula system: `frontend/features/formulas/` — `formula-sheet.ts` (`classifyFormulaLine`), `classified-catalog.ts` (143 units / 6,937 lines), pages `frontend/app/(app)/formulas/…`.
- Mobile API: `backend/src/api/mobile/{formulas,mindmaps,manifest}.ts` — `requireAuth` + `requireTier("plus")`, cursor pagination.
- Android banks: `android-native/…/ui/screens/corpus/ManifestBankScreen.kt` (formula bank, classification cards), `ui/components/reader/MathText.kt` + `LatexNormalizer.kt` (LaTeX rendering).
- User state sync (compatibility-critical): `backend/src/api/user/state.controller.ts` ↔ `android-native/…/data/repository/UserStateSyncClient.kt`, namespace `/api/user-state/:namespace`.

## Build / test commands

- Frontend typecheck: `cd frontend && npx tsc --noEmit` (~50 s).
- Content build: `npm run content:build` (green baseline: 942 syllabus notes, 4153 corpus).
- Scoped repo check: `npm run check`; full gate before pushing main: `npm run check:all`.
- Android compile: `cd android-native; $env:GRADLE_OPTS="-XX:+UseSerialGC -Xmx1024m -XX:MaxMetaspaceSize=512m"; .\gradlew.bat :app:compileDebugKotlin` (~10–20 min on this 8 GB machine; daemon OOMs if RAM is scarce — close MuMu/Chrome first).
- Cloud Function bundle: `cd firebase/functions-api; npm run build` (bundle ~448 MB incl. 71 MB content manifest).
- Deploy (user-run only; Perch shell blocks production deploys): `firebase deploy --only functions:api --project rn01-af00b`.

## Compatibility-sensitive components

- NEB routes & SEO: canonical links in `frontend/lib/navigation.ts` + `frontend/lib/site-index.ts`; syllabus order in `frontend/lib/syllabus.ts`.
- Android deep links and `RnApi.kt` endpoints.
- `/srs`, `/practice/mistakes`, `/ai-quiz/history`, `/analytics` — do not break.
- Mindmap manifest: `content/manifest.json` (~71 MB, 4,102 entries, 782 mindmaps) — must ship inside the `api` function bundle.

## Android release rule

Bump `versionCode` (+1) and `versionName` in `android-native/app/build.gradle.kts` before any release build (`AGENT_RULES.md`).