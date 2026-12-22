# Quiz Pro Upgrade Plan — All Aspects (Android Native, Web & Backend)

**Status:** Draft (ready to execute)  
**Target Surfaces:** Practice Quiz Runner · Verner AI Quiz Studio · Timed Entrance Mock Exams  
**Platforms:** Android Native (Kotlin + Jetpack Compose) · Frontend Web (Next.js + Tailwind) · Backend (Express + Firebase Cloud Functions + Supabase/Firestore/R2)

---

## 1. Goal & Reference Standard

Elevate every quiz surface on the platform to match the clarity, polish, visual feedback, and remediation depth shown in the two reference screens:

1. **Active Quiz Runner**
   - Deep-teal top bar: `✕` close (with exit-confirmation dialog), subject/unit quiz title, `⏸` pause button (freezes timer and obscures question stem).
   - Live countdown timer pill: `🕐 MM:SS` with embedded radial progress ring; shifts to urgent coral-red when low on time (`< 60s` or `< 15%` remaining).
   - Progress bar strip: `Question X of N` + `P%` label above a smooth teal→emerald gradient progress bar.
   - Scrollable color-coded Question Number Stepper Pills (`1, 2, 3, ...`): emerald (correct), coral-red (wrong), deep-teal pill (active), neutral gray (unanswered), plus subtle indicator when bookmarked.
   - Elevated Question Card: `Q# of N` chip, Bookmark (`🔖`) toggle persisted to the user's account, single-line Difficulty badge (`Easy` / `Intermediate` / `Hard`), bold LaTeX/KaTeX-capable question stem.
   - Interactive Answer Option Cards: clear neutral, selected, wrong (coral border/tint + `✕`), and correct (emerald border/tint + `✓`) states — never color-only.
   - Inline `💡 Explanation` + per-option `optionAnalysis` card revealed on check (or post-submit in Exam Mode), progressive Hint button, and one-tap `"Ask Veer about this question"` handoff.
   - Sticky bottom bar: `X / N answered` counter, outlined `← Back`, solid teal `→ Next` / `Finish`.

2. **Frosted-Glass Score & Analytics Modal**
   - Translucent glassmorphism overlay floating over the dimmed quiz runner (blur on Android 12+ / Web `backdrop-blur-md`; clean translucent scrim fallback on Android API 24–30).
   - Dynamic score-tiered hero header with circular Graduation Cap icon ring:
     - `< 50%` — Coral Red (`"Keep Learning!"`)
     - `50% – 79%` — Amber / Teal (`"Good Progress!"`)
     - `80% – 100%` — Emerald (`"Mastered!"`)
   - Animated circular donut score gauge (`40%` / `4/10`).
   - 3-column summary row: `✓ Correct`, `✕ Wrong`, `⏱ Time`.
   - Nested **Detailed Analytics** 2×2 card: `Time Taken`, `Points Earned X/Max`, `Difficulty` (single-line non-wrapping typography so `"Intermediate"` never wraps mid-word), `Avg. Time/Q`.
   - Dynamic primary CTA pill: `🔧 Fix N mistakes` (launches an instant Mistake-Fix Drill containing only missed questions), or `Review All Answers` / `New Quiz` when `N == 0`, plus secondary actions (`Review Answers`, `Done`, `Share`).

---

## 2. All 8 Aspects (Detailed Engineering Spec)

### Aspect 1 — Design System & Visual Tokens (Android Compose + Web Tailwind)

| Token | Light Value | Dark Value | Usage |
|---|---|---|---|
| `QuizHeaderTeal` | `#0B6B8A` | `#0A4F66` | Active runner top bar, primary Next/Finish/Fix pill |
| `QuizProgressStart` / `End` | `#0D7490` → `#16A34A` | `#0E7490` → `#22C55E` | Progress bar gradient fill |
| `QuizCorrect` | `#16A34A` (bg `#ECFDF5`) | `#22C55E` (bg `#052E16`) | Correct pill, option border/tint, `✓` icon |
| `QuizWrong` | `#E53935` (bg `#FEF2F2`) | `#F87171` (bg `#450A0A`) | Wrong pill, option border/tint, `✕` icon, urgent timer, `<50%` hero |
| `QuizMidTier` | `#D97706` (bg `#FFFBEB`) | `#FBBF24` (bg `#451A03`) | `50–79%` results hero, Intermediate difficulty chip |
| `QuizEasyTier` | `#16A34A` (bg `#F0FDF4`) | `#4ADE80` (bg `#052E16`) | Easy difficulty chip |
| `QuizHardTier` | `#DC2626` (bg `#FEF2F2`) | `#F87171` (bg `#450A0A`) | Hard difficulty chip |
| `QuizNeutralSurface` | `#FFFFFF` / `#F8FAFC` | `#111827` / `#1E293B` | Question card, nested 2×2 analytics card |
| `QuizModalGlass` | `rgba(255,255,255,0.78)` | `rgba(15,23,42,0.82)` | Frosted modal backdrop (`backdrop-blur-md` / `RenderEffect` blur on API 31+) |

**Typography & Layout Rules**
- Card corners: `20.dp` / `rounded-2xl` for modal & question card; `14.dp` / `rounded-xl` for option cards; full pill (`999.dp`) for timer, stepper active pill, and primary CTAs.
- Non-wrapping metric labels: `maxLines = 1`, `softWrap = false`, auto-scaling font step (11–13sp) on Android and `whitespace-nowrap` / compact sizing on Web so `"Intermediate"` and `"Avg. Time/Q"` never break mid-word.
- Loading states: replace plain `"Loading exam…"` text with structure-matched shimmer skeletons from `RnSkeleton.kt` (Android) and `SkeletonScreen` (Web).
- Dark-mode contrast: verify `>= 4.5:1` for text inside option states, explanation callouts, and modal cards.

---

### Aspect 2 — Unified Quiz Runner Architecture (Shared UI Kit, Zero Duplication)

Create ONE reusable UI kit per platform and plug it into all three existing quiz surfaces (no parallel quiz engine, no duplicated state machines).

**Android Native shared UI kit** — `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/`
1. `QuizHeaderBar.kt` — close (`✕`) with confirm dialog, subject/quiz title, pause (`⏸`), live countdown timer pill + radial ring.
2. `QuizProgressStepper.kt` — `Question X of N` + percentage, gradient `LinearProgressIndicator` equivalent, horizontal scrollable numbered status pills (`LazyRow` auto-scrolling active pill into center).
3. `QuizQuestionCard.kt` — `Q# of N` chip, Bookmark toggle button, Difficulty badge, `MathText` LaTeX stem, format slots (`MCQ`, `True/False`, `Fill-in-Blank`, `Short Answer`, `Long Answer`).
4. `QuizOptionCard.kt` — neutral / selected / correct / wrong option cards + inline `💡 Explanation` & `optionAnalysis` panel + progressive Hint toggle + `"Ask Veer about this question"` button.
5. `QuizResultsModal.kt` — frosted-glass overlay, dynamic hero banner, animated circular score donut (`Canvas` + `animateFloatAsState`), 3-column summary row, 2×2 **Detailed Analytics** card, dynamic `Fix N mistakes` / `Review All Answers` / `New Quiz` CTA.
6. `QuizPauseOverlay.kt` — freezes countdown, obscures question stem, offers `Resume`, `Restart`, and `Exit Quiz`.
7. `QuizBottomNavBar.kt` — `X / N answered` counter, outlined `← Back`, solid teal `→ Next` / `Finish`.

**Frontend Web shared UI kit** — `frontend/features/practice/components/quiz-ui/`
1. `quiz-header-bar.tsx`
2. `quiz-progress-stepper.tsx`
3. `quiz-question-card.tsx`
4. `quiz-option-card.tsx`
5. `quiz-results-modal.tsx`
6. `quiz-pause-overlay.tsx`
7. `quiz-bottom-nav-bar.tsx`

**Plug into the 3 existing quiz surfaces (both platforms):**
1. **Practice Quiz Runner:** `PracticeQuizScreen.kt` + `QuizRunnerViewModel.kt` (Android) and `practice-session.tsx` + `mcq-question.tsx` (Web).
2. **Verner AI Quiz Studio (5 formats):** `AiQuizScreen.kt` (Android) and `quiz-studio.tsx` (Web).
3. **Timed Entrance Mock Exams:** `MockExamScreen.kt` + `MockExamViewModel.kt` (Android) and `mock-exams-view.tsx` (Web).

---

### Aspect 3 — Timer, Pause, Study Mode vs Exam Mode & State Safety

- **Timer configuration:**
  - Auto-default based on format & difficulty (e.g. `60s/Q` Easy, `90s/Q` Intermediate, `120s/Q` Hard) with user override (`Untimed` / `Timed`).
  - Embedded radial progress ring shrinks smoothly with remaining fraction; turns coral-red + subtle pulse when `< 60s` or `< 15%` remaining.
  - Per-question stopwatch (`questionElapsedMs[]`) accumulates time spent on each item for accurate `Avg. Time/Q` even when navigating Back/Next.
  - Auto-submit on `00:00` opens `QuizResultsModal` cleanly without losing answered items.
- **Pause overlay:**
  - Tapping `⏸` stops the ticker immediately, saves current elapsed time, and replaces/blurs the stem so pausing cannot be used to read timed questions.
- **Study Mode vs Exam Mode:**
  - **Study Mode (default for Practice & AI Quiz):** instant check feedback, green/red stepper pills, inline `💡 Explanation` + `optionAnalysis`, optional Hint.
  - **Exam Mode (default for Mock Exams, selectable in AI/Practice):** neutral `"answered"` stepper pills until `Finish`; reveals full color-coding, explanations, and `Fix N mistakes` only after submission.
- **State safety / crash recovery:**
  - Android: persist `index`, `answers`, `bookmarkedIds`, `questionElapsedMs`, `remainingMs`, `mode`, `isPaused`, and `mistakeDrillIds` via `SavedStateHandle` (with safe fallback on process death).
  - Web: mirror in-progress draft in `sessionStorage` keyed by quiz/set ID; clear on completion or explicit exit.

---

### Aspect 4 — "Fix N Mistakes" Drill, Question Bookmarking & Veer Handoff

- **Instant `Fix N mistakes` Drill:**
  - Clicking `Fix N mistakes` inside `QuizResultsModal` builds an immediate follow-up session containing **only** the indices where the student answered wrong (or skipped in Exam Mode).
  - Optional toggle to shuffle option order so students prove concept mastery rather than memorizing letter position (`A/B/C/D`).
  - Tracks drill provenance (`mode = "mistake-drill"`, `parentAttemptId`) and displays improvement on completion (e.g., `"Fixed 5 of 6 mistakes!"`).
  - Loops seamlessly until `0` mistakes remain (then swaps CTA to `"All Mistakes Cleared — New Quiz"` / `"Done"`).
- **Question Bookmarking (Zero New Tables):**
  - Tapping `🔖` on `QuizQuestionCard` writes directly into the existing account-backed `bookmarks` namespace in `user_state`:
    - Android: `BookmarkStore.kt` + `BookmarkSync.kt`
    - Web: `frontend/lib/bookmarks.ts`
  - Payload stores `{ id: "quiz:<setId>:<questionId>", kind: "quiz-question", subject, topic, prompt, correctAnswer, explanation, savedAt }` so bookmarked questions appear inside `/bookmarks` and sync across devices.
- **"Ask Veer about this question" Handoff:**
  - Deep-links question stem, chosen wrong option, correct answer, and explanation into Veer Chat / Page Agent (`AiDraftHandoff` on Android, route query/prefill on Web) for guided follow-up teaching.
- **SRS Flashcard Hook (optional button in modal/review):**
  - One-tap `"Add N mistakes to Flashcards"` creates SM-2 cards through `frontend/lib/srs.ts` and the native SRS store.

---

### Aspect 5 — Scoring, Points/XP, Analytics & History Persistence

- **Deterministic Points Formula (displaying e.g. `Points Earned: 20/50`):**
  - Easy: `5 pts` per correct (`10Q = 50 pts max`)
  - Intermediate: `5 pts` per correct (or `10 pts` for writing/long-answer)
  - Hard: `10 pts` per correct
  - `mistake-drill` awards bonus mastery feedback without double-inflating leaderboard XP (reuse existing `xpForSet` / `mcqSetXp`).
- **Backward-Compatible Backend Payload Extensions** (all new fields optional so older clients remain valid):
  - `durationSeconds?: number`
  - `avgSecondsPerQuestion?: number`
  - `pointsEarned?: number`
  - `maxPoints?: number`
  - `mistakeIndices?: number[]`
  - `mode?: "study" | "exam" | "mistake-drill"`
  - `parentAttemptId?: string`
- **Server-Verified Integrity & Cross-Device Storage:**
  - Reuse existing `claimQuizAttempt` (`backend/src/api/ai/quiz-attempt.service.ts`, migration `037_quiz_attempt_integrity.sql`) so server-issued AI quiz attempts cannot be forged.
  - Persist completed attempts per authenticated user in Supabase (`quiz_history` / `practice_attempts`) with Firestore/R2 sync where used by mobile/web history views.
  - Surface `durationSeconds`, `avgSecondsPerQuestion`, `pointsEarned/maxPoints`, and `"Fix N mistakes"` button inside:
    - Android: `AiQuizHistoryScreen.kt`, `PracticeHistoryScreen.kt`
    - Web: `frontend/app/(app)/ai-quiz/history/page.tsx`, `frontend/app/(app)/practice/history/page.tsx`, `/analytics`

---

### Aspect 6 — Content Quality, LaTeX/KaTeX & Adaptive Question Generation

- **Full Math & Science Rendering Parity:**
  - Upgrade `PracticeQuizScreen.kt` from plain `Text` to `MathText` (inline `$...$` / `\(...\)` and display `$$...$$` / `\[...\]`), matching `AiQuizScreen.kt` and Web `MathMarkdown`.
  - Apply `MathText` / `MathMarkdown` inside **stems, all options, hints, explanations, and `optionAnalysis`**.
- **Scenario / Application-Level NEB & CEE Quality:**
  - Tighten `backend/src/ai/mcq-practice-rules.ts` to favor scenario/reasoning stems (clinical, ecological, experimental, numerical — matching the Biology reference screenshot) and require concise per-option `optionAnalysis` (`A/B/C/D`) explaining *why* each distractor is wrong.
  - Normalize `content/practice/**` and `backend/sources/quiz/**` question metadata so every unit shows question count, difficulty, and prior mastery % before launch.
- **Adaptive Weak-Topic Mode:**
  - Add optional `adaptive: true` flag to `POST /api/ai/generate-questions` that reads the user's recent `mistakeIndices` / missed topics from `quiz-history` and biases newly generated questions toward weak units.

---

### Aspect 7 — Performance, Offline Support, Haptics & Accessibility

- **60fps Motion & Rendering:**
  - `animateFloatAsState` (tween with fast-out-slow-in) for circular score donut and gradient progress bar.
  - `RnDirectionalContent` horizontal slide between questions (`Back` reverses direction).
  - Frosted glass modal uses `Modifier.blur(...)` / `RenderEffect` on Android 12+ (API 31+) with clean semi-opaque tinted scrim on API 24–30 so lower-end devices stay smooth.
- **Offline Support:**
  - Practice sets load offline via existing Room cache in `PracticeRepository`.
  - Bookmarks and completed Practice attempts queue locally when offline and flush via `BookmarkSync` / `PracticeHistoryRecorder` on reconnect.
- **Haptics:**
  - Subtle `LocalHapticFeedback` tap on option selection, short confirmation pulse on correct, soft reject pulse on wrong, and celebratory pulse on modal reveal (respecting system haptic settings).
- **Accessibility:**
  - Clear `contentDescription` / `aria-label` on every stepper pill (e.g., `"Question 3 of 10, wrong"`, `"Question 7 of 10, current"`).
  - Timer uses `aria-live="off"` with spoken milestone announcements only at `60s`, `30s`, and `10s`.
  - Never rely solely on color: every state pairs color with an icon (`✓`, `✕`, dot, filled ring) and text label.
  - Enforce `>= 48.dp` / `44px` minimum touch targets on stepper pills, bookmark icon, pause/close buttons, and footer actions.

---

### Aspect 8 — Tier Access, Testing & Release Discipline

- **Tier Behavior:**
  - Respect existing tier gates without nagging chips: Guest (daily AI quiz quota), Member (Practice + Veer subjective/standard flows), Plus/Pro/Owner (full AI Quiz Studio, adaptive mode, analytics & history).
- **Test Coverage Plan:**
  - **Android JVM unit tests:**
    - `QuizRunnerViewModelTest.kt` — timer tick, pause/resume, auto-submit on `00:00`, per-question elapsed time, `Avg. Time/Q`, bookmark toggle, `Fix N mistakes` drill creation & completion loop.
    - `AiQuizViewModelTest.kt` — stepper status pills, Study vs Exam mode, analytics metrics, mistake drill.
    - `MockExamViewModelTest.kt` — timer ring urgent threshold, pause obscures stem, results modal handoff.
    - New `QuizAnalyticsCalculatorTest.kt` — score tier (`<50%`, `50–79%`, `80–100%`), `Points Earned`, `Avg. Time/Q` formatting, zero-division safety.
  - **Frontend Vitest / RTL tests:**
    - `frontend/tests/components/practice/practice-session.test.tsx` (new or expanded) — stepper pills, timer, pause, frosted modal, `Fix N mistakes` button, bookmark sync.
    - `frontend/tests/components/ai/quiz-studio.test.tsx` & `quiz-studio-formats.test.tsx` — all 5 formats + analytics modal.
  - **Backend tests:**
    - `backend/tests/integration/quiz-attempt-integrity.test.ts` — new optional analytics fields persist and validate cleanly.
    - `backend/tests/integration/mobile-practice.test.ts` — mobile practice payloads & history metrics.
    - `backend/tests/unit/ai/mcq-practice-rules.test.ts` — scenario-style prompt rules & `optionAnalysis` contract.
- **Release & Changelog Rules (`AGENT_RULES.md`):**
  - Update **both** web `frontend/app/(app)/changelog/page.tsx` and backend mobile changelog when shipping.
  - Bump **both** `versionCode` (+1) and `versionName` in `android-native/app/build.gradle.kts` before building a new Android release.
  - Run scoped checks before committing (`npm run check`, `npm run lint:ratchet`, Android CI `./gradlew testDebugUnitTest`).

---

## 3. Complete File Map (Exact Paths)

All files below are classified as **[IMPORTANT CORE FILE]** unless explicitly marked otherwise.

### A. Android Native — New Shared Quiz UI Kit (`[IMPORTANT CORE FILE]`)
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizThemeTokens.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizHeaderBar.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizProgressStepper.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizQuestionCard.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizOptionCard.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizPauseOverlay.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizBottomNavBar.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizResultsModal.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/quiz/QuizAnalyticsCalculator.kt`

### B. Android Native — Existing Files to Upgrade (`[IMPORTANT CORE FILE]`)
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/PracticeQuizScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/QuizRunnerViewModel.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/PracticeHubScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/aiquiz/AiQuizScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/aiquiz/AiQuizHistoryScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practicehistory/PracticeHistoryScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/mockexams/MockExamScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/mockexams/MockExamViewModel.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/quiz/QuizBankScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/local/BookmarkStore.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/local/BookmarkSync.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/PracticeHistoryRecorder.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/PracticeCommunityRepository.kt`

### C. Frontend Web — New Shared Quiz UI Kit (`[IMPORTANT CORE FILE]`)
- `frontend/features/practice/components/quiz-ui/quiz-header-bar.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-progress-stepper.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-question-card.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-option-card.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-pause-overlay.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-bottom-nav-bar.tsx`
- `frontend/features/practice/components/quiz-ui/quiz-results-modal.tsx`
- `frontend/features/practice/components/quiz-ui/index.ts`

### D. Frontend Web — Existing Files to Upgrade (`[IMPORTANT CORE FILE]`)
- `frontend/features/practice/components/practice-session.tsx`
- `frontend/features/practice/components/mcq-question.tsx`
- `frontend/features/practice/components/practice-launcher.tsx`
- `frontend/features/practice/history.ts`
- `frontend/features/practice/types.ts`
- `frontend/features/practice/mcq-bank.ts`
- `frontend/features/ai/components/quiz-studio.tsx`
- `frontend/components/study/mock-exams-view.tsx`
- `frontend/lib/api/ai-quiz-history.ts`
- `frontend/lib/bookmarks.ts`
- `frontend/lib/srs.ts`
- `frontend/app/(app)/practice/page.tsx`
- `frontend/app/(app)/practice/session/page.tsx`
- `frontend/app/(app)/practice/history/page.tsx`
- `frontend/app/(app)/ai-quiz/page.tsx`
- `frontend/app/(app)/ai-quiz/history/page.tsx`
- `frontend/app/(app)/mock-exams/page.tsx`
- `frontend/app/(app)/changelog/page.tsx`

### E. Backend API & AI Rules (`[IMPORTANT CORE FILE]`)
- `backend/src/ai/mcq-practice-rules.ts`
- `backend/src/api/ai/quiz-attempt.service.ts`
- `backend/src/api/ai/quiz-history.controller.ts`
- `backend/src/api/practice/practice.routes.ts`
- `backend/src/api/practice/history.controller.ts`
- `backend/src/api/practice/tests.controller.ts`
- `backend/src/api/mobile/practice.ts`
- `backend/src/db/repositories/quiz-attempt.repository.ts`

### F. Tests (`[IMPORTANT CORE FILE]`)
- `android-native/app/src/test/java/com/ravikisan/platform/compose/ui/components/quiz/QuizAnalyticsCalculatorTest.kt` (new)
- `android-native/app/src/test/java/com/ravikisan/platform/compose/ui/screens/practice/QuizRunnerViewModelTest.kt`
- `android-native/app/src/test/java/com/ravikisan/platform/compose/ui/screens/aiquiz/AiQuizViewModelTest.kt`
- `android-native/app/src/test/java/com/ravikisan/platform/compose/ui/screens/mockexams/MockExamViewModelTest.kt`
- `frontend/tests/components/practice/practice-session.test.tsx` (new)
- `frontend/tests/components/ai/quiz-studio.test.tsx`
- `frontend/tests/components/ai/quiz-studio-formats.test.tsx`
- `backend/tests/integration/quiz-attempt-integrity.test.ts`
- `backend/tests/integration/mobile-practice.test.ts`
- `backend/tests/unit/ai/mcq-practice-rules.test.ts`

---

## 4. Phased Execution Roadmap

### Phase 1 — Shared Tokens, Analytics Calculator & UI Kit (Foundation)
- Create `QuizThemeTokens.kt`, `QuizAnalyticsCalculator.kt`, and all 7 shared quiz composables under `android-native/.../ui/components/quiz/`.
- Create matching Web components under `frontend/features/practice/components/quiz-ui/`.
- Add `QuizAnalyticsCalculatorTest.kt` and verify pure math/tier calculations (`<50%` / `50–79%` / `80–100%`, `Avg. Time/Q`, `Points Earned X/Max`).

### Phase 2 — Upgrade Practice Quiz Runner (Android + Web)
- Wire shared UI kit into `PracticeQuizScreen.kt` + `QuizRunnerViewModel.kt` (replace plain `Text` with `MathText`, add countdown timer ring, pause overlay, per-question elapsed time, stepper pills, bookmark toggle, shimmer loading skeleton, `SavedStateHandle` persistence).
- Wire matching Web components into `practice-session.tsx` + `mcq-question.tsx` (`sessionStorage` recovery, keyboard shortcuts `1–4` / `Enter` / `←` / `→`).
- Implement `Fix N mistakes` drill loop + `"Ask Veer about this question"` handoff.

### Phase 3 — Extend Verner AI Quiz Studio (All 5 Formats)
- Plug the exact same shared header, stepper, question card, pause overlay, and frosted-glass results modal into `AiQuizScreen.kt` and `quiz-studio.tsx`.
- Preserve all 5 formats (`mcq`, `true-false`, `fill-blank`, `short-answer`, `long-answer`) and server-verified `attemptId` grading.
- Add adaptive weak-topic toggle feeding recent missed topics into `POST /api/ai/generate-questions`.

### Phase 4 — Extend Timed Entrance Mock Exams
- Plug shared runner chrome, pause overlay, Exam Mode neutral stepper pills, and frosted-glass results modal into `MockExamScreen.kt` + `MockExamViewModel.kt` and `mock-exams-view.tsx`.
- Keep Exam Mode feedback hidden until submission, then unlock full color-coded review + `Fix N mistakes`.

### Phase 5 — Backend Analytics Persistence & Scenario Prompt Upgrade
- Add backward-compatible optional fields (`durationSeconds`, `avgSecondsPerQuestion`, `pointsEarned`, `maxPoints`, `mistakeIndices`, `mode`, `parentAttemptId`) to `quiz-history.controller.ts`, `quiz-attempt.service.ts`, `practice/history.controller.ts`, and `mobile/practice.ts`.
- Refine `mcq-practice-rules.ts` for scenario-style NEB/CEE stems and concise per-option `optionAnalysis`.
- Surface analytics metrics and `"Fix N mistakes"` launch buttons in `AiQuizHistoryScreen.kt`, `PracticeHistoryScreen.kt`, and Web history pages.

### Phase 6 — Polish, Testing, Changelog & Release
- Audit dark mode, Android API 24–30 blur fallback, `>= 48.dp` touch targets, single-line `"Intermediate"` metric sizing, haptics, and screen-reader labels.
- Run verification gates:
  - Backend: `cd backend && npx tsc --noEmit && npx vitest run tests/integration/quiz-attempt-integrity.test.ts tests/integration/mobile-practice.test.ts tests/unit/ai/mcq-practice-rules.test.ts`
  - Frontend: `cd frontend && npx tsc --noEmit && npm run lint:ratchet && npx vitest run tests/components/practice/practice-session.test.tsx tests/components/ai/quiz-studio.test.tsx tests/components/ai/quiz-studio-formats.test.tsx`
  - Android: GitHub Actions `android-native-release.yml` (`./gradlew testDebugUnitTest` + `bundleRelease` + `assembleDebug`) after bumping `versionCode` (+1) and `versionName`.
- Update changelog (Web + Backend mobile changelog).

---

## 5. Acceptance Criteria Checklist

- [ ] Active runner header shows `✕` (with confirm), quiz title, `⏸` pause (freezes timer + hides stem), and `MM:SS` countdown pill with radial ring that turns coral-red when urgent.
- [ ] Progress bar updates smoothly with `Question X of N` + `P%` and scrollable color-coded stepper pills (`green` / `red` / `teal active` / `gray` / `bookmark dot`).
- [ ] Every question stem, option, hint, and explanation renders LaTeX/KaTeX cleanly on both Android (`MathText`) and Web (`MathMarkdown`).
- [ ] Bookmark toggle saves into existing `bookmarks` `user_state` namespace across devices.
- [ ] Frosted-glass results modal renders over the dimmed runner with score-tiered hero (`<50%`, `50–79%`, `80–100%`), animated donut gauge, 3-stat row, non-wrapping 2×2 **Detailed Analytics** card (`Time Taken`, `Points Earned X/Max`, `Difficulty`, `Avg. Time/Q`), and dynamic `Fix N mistakes` button.
- [ ] `Fix N mistakes` launches an instant drill of only missed items and loops until 0 mistakes or exit.
- [ ] Study Mode gives instant feedback; Exam Mode defers feedback until submit.
- [ ] In-progress state survives rotation / app backgrounding / tab reload.
- [ ] Offline Practice sets run from Room cache and queue history/bookmark sync for reconnect.
- [ ] All backend, frontend, and Android unit/integration tests pass with no React Compiler lint regressions.
