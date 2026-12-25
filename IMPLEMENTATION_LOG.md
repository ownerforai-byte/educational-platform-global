# IMPLEMENTATION_LOG.md — Verner Upgrade

Concise log of completed phases. Newest first. Update only on meaningful changes.

## 2026-12-22 — Formula LaTeX/classification + mindmap classification trees (COMPLETE)

### Completed
- **Formula classifier (web)**: `frontend/features/formulas/formula-sheet.ts` — pure per-line `classifyFormulaLine()` → Equation / Definition / Rule / Note / Display. Validated against the real catalog (6,937 lines → 1,109 equations, 1,659 rules, 70 display, 32 definitions).
- **Formula unit pages bordered**: `frontend/app/(app)/formulas/[subject]/[unit]/page.tsx` and `formulas/class-12/[subject]/[unit]/page.tsx` — kind-colored bordered cards (`KIND_CARD`), KaTeX display-math boxes around core formulas.
- **Formula hub chips**: `classified-catalog.ts` exposes capped `formulaPreview` (40 lines); `classified-formula-directory.tsx` renders per-unit classification chips + a hub-wide kind census.
- **Mindmap classification trees (Class 11 + 12)**: `frontend/features/mindmap/classification-tree.ts` — `classifyTopicTitle()` + `buildUnitClassificationTree()` groups unit topics into 6 buckets (Classification & types → Laws → Derivations → Definitions → Applications → Core concepts), curriculum order preserved. Wired into: chapter pages (`chapter-detail-view.tsx`, interactive MindmapInterface), `/mindmap` hub (`ClassificationStrip`), topic pages (pre-existing topic-level tree).
- **Android formula bank**: `ManifestBankScreen.kt` — `FormulaBankLine` composable with same 4-way classification, colored left-bar + label (cyan EQUATION, emerald DEFINITION, amber RULE, neutral NOTE), `BorderStroke`-style border via `border` modifier (Material3 version here lacks `Surface(border=…)`), markdown cosmetics stripped from prose lines, formulas through `MathText`.
- **Side-fixes**: `MainActivity.kt` missing `mutableStateOf` / `rememberSaveable` / `setValue` imports (pre-existing broken edit) fixed. Gradle daemon OOM issue diagnosed: Windows commit limit, not code.

### Files changed
- Web: `formula-sheet.ts`, both formula unit pages, `classified-catalog.ts`, `classified-formula-directory.tsx`, `classification-tree.ts`, `chapter-detail-view.tsx`, `mindmap/page.tsx`.
- Android: `ManifestBankScreen.kt`, `MainActivity.kt`.

### Validation
- `npx tsc --noEmit` (frontend): clean, run twice.
- `:app:compileDebugKotlin`: BUILD SUCCESSFUL (log `.perch/kotlin-compile-formula11.log`).
- Earlier failures resolved: `BorderStroke` unresolved (switched to `border` modifier); two daemon OOM kills (memory pressure, not code).

### Pending
- **Deploy `functions:api`** (mindmap manifest fix, 782 maps): blocked by Perch review gate; user must run `firebase deploy --only functions:api --project rn01-af00b` from a plain terminal. Bundle prepped in `firebase/functions-api/lib`.
- Older open items (unchanged): `npm run check` fails for 4 pre-existing reasons; missing `_unit-*.html` hubs for G11 English mindmaps; quiz kit web mirror + screen wiring; spring IME animation for five `ChatComposer` callers.