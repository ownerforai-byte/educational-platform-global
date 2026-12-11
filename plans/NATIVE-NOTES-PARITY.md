# Native Notes Parity — website notes ↔ Android app

Status: **plan + foundation**. Read this first in a later session; §7 says where to resume.

## 1. The goal

Every note a student can read on the website must read identically in the app, plus four
app-only additions that the web surface does not give as data:

1. **Diagrams** — resolved from a search query (Wikimedia/Google), not authored per note.
2. **Examples** — worked problems shown as their own list, not buried in prose.
3. **Hierarchy** — class → subject → unit → topic navigation, not a flat list.
4. **Tables** — comparison tables built by code from the note's own fields.

## 2. What each side actually has today

| Surface | Count | Size |
|---|---|---|
| Website concept notes `content/notes/concepts/**` | **1 773** | 106 MB on disk, **20.7 MB** renderable, **5.1 MB** gzip |
| Website theory notes `content/notes/theory/**` | 26 (class-11 only) | 576 KB |
| Website mindmaps `content/visuals/mindmaps/**` | 780 | — |
| Website code-drawn figures `features/docs/figures/registry.ts` | 1 677 | — |
| **App bundle** `assets/info/note-library.json` | 26 full + **1 477 title-only** | 511 KB |

**The app does not have the website's notes.** It has 26 readable notes (all class-11) and
1 477 concept rows that are *titles with no body* — tapping one does nothing.

### Field coverage across all 1 772 concept notes

| Field | Coverage | Field | Coverage |
|---|---|---|---|
| `notes` | 100% | `examples` | 83% |
| `keyPoints` | 87% | `exercises` | 83% |
| `summary` | 79% | `numericals` | 78% |
| `importantConcepts` | 83% | `confusion` | 83% |
| `importantStatements` | 83% | `formulas` | 83% |
| `universalFacts` | 83% | `mcqs` | 83% |
| `examNotes` | 83% | `practice` | 83% |
| `examShortTricks` | 83% | `bounds` | 30% |
| `specialNotes` | 83% | `mindmap` | 6% |
| `importantNotes` | 83% | `specificConditions` | 6% |
| `importantTasks` | 83% | | |

### Tab taxonomy mismatch (the real "no foundation" problem)

The website topic page (`components/content/content-tabs.tsx`) has **12 tabs**:
`notes · mcq · numericals · entrance · self-check · curated-notes · related · bounds ·
exam-tips · journal · resources · post`.

The app invented **6 tabs that no website page has**: `Notes · Concepts · Formula ·
Examples · PYQs · Mindmap`. So even the 26 notes it does ship are filed under labels the
website never uses. This is why parity feels absent — nothing maps.

## 3. Gaps, ranked

| # | Gap | Evidence | Severity |
|---|---|---|---|
| G1 | 1 747 of 1 773 notes have **no body in the app** | app asset has 1 477 title-only rows | blocker |
| G2 | No **class-12** notes at all (theory dir is class-11 only) | `content/notes/theory/` has 26 class-11 files | blocker |
| G3 | Tab names invented; don't match website | 6 app tabs vs 12 web tabs | blocker |
| G4 | No **unit → topic** hierarchy; flat list + 2 chips | `NoteLibraryScreen.kt` L167-260 | high |
| G5 | `explanation`/`steps` of `exercises` never rendered | `exercises` is `{question,steps,answer}` | high |
| G6 | `mcqs` never rendered as answerable questions | 1 476 notes carry them | high |
| G7 | `numericals`, `practiceQuestions` never rendered | 1 383 / 1 476 notes | high |
| G8 | Tables exist only for the 26 theory notes | `tables` in concept corpus: 0 | med |
| G9 | Diagrams only for 26 theory notes | `diagrams` in concept corpus: 0 | med |
| G10 | `bounds`, `specificConditions` never surfaced | 526 / 100 notes | med |

## 4. Foundation to build (this session)

**F1 — one generator, one asset, no drift.** Replace the theory-only walk in
`content-tools/native-note-library.mjs` with a corpus walk that emits, per class+subject,
a **sharded** asset so no single file is huge:

```
assets/notes/<class>/<subject>.json    # full note bodies for that shard
assets/notes/index.json                # hierarchy: class → subject → unit → topic + counts
```

Shard sizes (gzip) are 0.02–0.89 MB — safe for APK raw assets.

**F2 — website-faithful tab set.** App tabs become the website's tabs. A tab with no source
data says so instead of vanishing (already the working-tree behaviour, keep it).

**F3 — code-built tables.** Generate per note, from its own fields:
- "At a glance" — `keyPoints` as a 2-col table when ≥4 points
- "Formula sheet" — `formulas` as formula → meaning rows
- "Common confusions" — `confusion` as wrong → right pairs (parse the `X, not Y` shape; skip when unparseable)
- "Bounds" — `bounds` as formula → limit

**F4 — diagram slots for every note.** Every note gets a `searchQuery` diagram slot
(`<topicTitle> diagram class 11 <subject> NEB`) resolved by the existing
`/api/mobile/diagram` route → Wikimedia, cached per query.

**F5 — examples + numericals as first-class lists.** `examples`, `numericals`,
`practiceQuestions` render as their own sections with markdown/LaTeX via `ChatMarkdown`.

**F6 — hierarchy navigation.** `index.json` drives class → subject → unit → topic browse.
The flat search stays as a second entry point.

**F7 — MCQs answerable.** `mcqs` render as question + options with reveal, matching
`topic-vertical-notes.tsx` behaviour.

## 5. Non-goals (deliberate)

- **Don't ship the 106 MB raw tree.** Only the 20.7 MB renderable projection, sharded.
- **Don't ship 1 677 React figures.** They're `.tsx`; the app uses query-resolved diagrams.
- **Don't author new facts.** Every extra is derived from fields already in the note.
- **Don't touch** the in-flight rails/periodic-table work in the working tree.

## 6. Verification

- `npm run native:notes` regenerates every shard + index; `--check` fails on drift.
- `node content-tools/native-note-library.mjs --check` in `content:build:check`.
- Kotlin unit tests: shard parse, index hierarchy, slug stability, tab mapping, table builder.
- `./gradlew :app:testDebugUnitTest --tests '*notes*'`.

## 7. Where to resume (next session)

If §4 is complete: start at **G5–G7 depth** (exercise `steps`, MCQ reveal, numericals
rendering parity) then **G9** (diagram quality: pick the best Wikimedia hit, show licence).
If §4 is not complete: run `npm run native:notes -- --check` first — drift tells you which
shard is stale, then resume the first unchecked item in §4.

## 8. File map

| File | Role |
|---|---|
| `content-tools/native-note-library.mjs` | generator (rewrite) |
| `assets/notes/index.json` | generated hierarchy |
| `assets/notes/<class>/<subject>.json` | generated note bodies |
| `android-native/.../screens/notes/NoteLibraryScreen.kt` | reader (extend) |
| `android-native/.../screens/notes/NoteCorpus.kt` | **new** models + loader |
| `android-native/.../screens/notes/NoteTables.kt` | **new** code-built tables |
| `android-native/.../screens/notes/NoteDiagramViewModel.kt` | exists, reuse |
