# Native Study Section — Full Parity Plan
**Goal:** app == website for the entire Learn tab flow, from the subject hub down to every topic tab.

---

## 1. Current state

```
Learn tab
  └── SyllabusScreen / CurriculumScreen
        ├── Class grid            ✅ works
        ├── Subject grid          ✅ works
        ├── Subject Hub           ✅ exists — unit list only, NO section tabs
        │     (Syllabus / Theory / Mindmap tabs missing)
        ├── Theory & PYQs         ✅ exists as a standalone surface
        └── Unit tap → StudyUnitScreen
              └── Topic tap       ❌ opens browser / web fallback
                    (Details, Quick 3, Related, Bounds, Exam Tips = all browser)
```

---

## 2. Target state (app == website)

```
Learn tab
  └── CurriculumScreen (unchanged shell)
        ├── Class grid                    ✅ keep as-is
        ├── Subject grid                  ✅ keep as-is
        └── Subject Hub                   UPGRADE → add 5-tab section nav
              │
              ├── Tab: Chapters           unit cards (already here — make it a tab)
              ├── Tab: Syllabus           CDC table per unit
              ├── Tab: Theory & PYQs      theory blocks + year-bucketed PYQs
              ├── Tab: Mindmap            mindmap canvas (wire existing MindmapScreen)
              └── Tab: Practical          science only → PracticalScreen
                    │
                    └── Unit card tap → D2: ChapterDetailScreen (NEW)
                          ├── Unit header (title / hours / topic count)
                          ├── Official syllabus panel
                          ├── Topic cards list
                          └── Resources strip (PDFs)
                                │
                                └── Topic card tap → D3: TopicScreen (NEW)
                                      ├── Tab: Details
                                      ├── Tab: Quick 3 Self-check
                                      ├── Tab: Related Topics
                                      ├── Tab: Bounds & Limits
                                      ├── Tab: Exam Tips
                                      ├── Tab: MCQs
                                      ├── Tab: Resources
                                      └── Tab: Journal
```

---

## 3. Deliverables

### D1 — Subject Hub section tabs
| | |
|---|---|
| **File** | `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumScreen.kt` |
| **Change** | Add a horizontal `TabRow` inside the existing `SubjectHubSurface` composable. Each tab swaps the content area below it. |

**Tabs and their content:**

| Tab key | Label | Content |
|---|---|---|
| `chapters` | Chapters | existing unit-cards list (default tab) |
| `syllabus` | Syllabus | CDC unit/topic table, hours, marks weightage |
| `theory` | Theory & PYQs | reuse existing `TheorySurface` composable |
| `mindmap` | Mind Map | navigate to existing `MindmapScreen` with subject scope |
| `practical` | Practicals | science subjects only → navigate to `PracticalScreen` |

No new files required. Pure Compose tab bar + content switch inside the existing composable.

---

### D2 — Chapter Detail Screen
| | |
|---|---|
| **New file** | `ui/screens/study/ChapterDetailScreen.kt` |
| **Triggered by** | Unit card tap in `SubjectHubSurface` (replaces direct `StudyUnitScreen` push) |

**Content sections in order:**

1. **Unit header** — title, teaching hours chip, topic count chip, back button
2. **Official syllabus panel** — collapsible card listing every topic in the unit with its CDC description
3. **Topic cards** — one card per topic; each taps into D3 `TopicScreen`
4. **Resources strip** — chapter PDF list via `EmbeddedWebsiteContent` or native PDF block list

`StudyUnitScreen` is kept as the fallback for deep-links that arrive without a topic slug.

---

### D3 — Topic Screen + ViewModel
| | |
|---|---|
| **New files** | `ui/screens/study/TopicScreen.kt`, `ui/screens/study/TopicViewModel.kt` |
| **Triggered by** | Topic card tap in `ChapterDetailScreen` |

**Tab bar (same IDs as the web `ContentTabs`):**

| Tab | Label | Native approach |
|---|---|---|
| `notes` | Details | `NoteReader` with KaTeX via `MathText`; `EmbeddedWebsiteContent` fallback when no cached note exists |
| `self-check` | Quick 3 Self-check | 3 inline questions from the note JSON `self-check` field; immediate feedback |
| `related` | Related Topics | chip list from `RavikishanConceptField.related` |
| `bounds` | Bounds & Limits | bullet list from `RavikishanConceptField.bounds` |
| `exam-tips` | Exam Tips | bullet list from `RavikishanConceptField.examNotes`; Plus tier gate |
| `mcq` | MCQs | reuse existing `PracticeQuizScreen` composable scoped to this topic |
| `resources` | Resources & Docs | chapter PDF list from chapter-resources catalog |
| `journal` | Journal | deep-link to existing `JournalScreen` |

**`TopicViewModel` responsibilities:**
- Accept route args: `classSlug`, `subjectSlug`, `unitId`, `topicSlug`
- Fetch note content (existing `SyllabusRepository` chain: catalog → r-notes → Room cache)
- Expose `loading`, `error`, `noteTitle`, `sections` (NoteReader), `fields` (concept fields), `mcqs`
- Track selected tab index in saved state

---

### D4 — Route wiring + version bump
| | |
|---|---|
| **Files** | `navigation/RnNavHost.kt`, `app/build.gradle.kts` |

**New nav destinations to add in `RnNavHost`:**

```
chapter-detail/{classSlug}/{subjectSlug}/{unitId}
  → ChapterDetailScreen(classSlug, subjectSlug, unitId)

topic/{classSlug}/{subjectSlug}/{unitId}/{topicSlug}
  → TopicScreen(classSlug, subjectSlug, unitId, topicSlug)
```

**Route changes:**
- `SubjectHubSurface` unit card `onOpenUnit` → push `chapter-detail/...` instead of `study/{unitId}`
- `ChapterDetailScreen` topic card → push `topic/...`
- Add both routes to `WebParity.live` map

**Version bump:**
- `versionCode` 57 → 58 in `app/build.gradle.kts`

---

## 4. Build + install sequence

```
Step 1   Build D1  (tab bar in SubjectHubSurface — no new files)
Step 2   Build D2  (ChapterDetailScreen.kt)
Step 3   Build D3  (TopicScreen.kt + TopicViewModel.kt)
Step 4   Build D4  (RnNavHost.kt wiring + versionCode bump)
Step 5   gradlew assembleDebug
Step 6   adb -s emulator-5554 install -r app/build/outputs/apk/debug/app-debug.apk
Step 7   Verify on emulator:
           Learn → Class 11 → Physics → tabs visible
           Chapters tab → unit card → ChapterDetailScreen opens
           topic card → TopicScreen opens with tab bar
           Details tab renders notes natively
           Quick 3 tab shows 3 self-check questions
```

---

## 5. What stays as browser / web fallback (intentional)

These open `EmbeddedWebsiteContent` (shared-session WebView) — same pattern as `/mind-studio` and `/admin`. Not gaps; deliberate scope boundary for this plan.

| Surface | Reason |
|---|---|
| Curriculum tab | complex server-rendered page, no mobile API equivalent |
| Exercises (`/topics/{topic}/exercises`) | large authored dataset, needs separate pass |
| Concepts, Legends & Facts (`/legend/...`) | `LegendScreen` exists; topic-scoped entry route needs its own pass |
| Post tab | owner-only, AI-generated exam paper; not part of student flow |
| Curated Notes tab | requires live Verner AI stream; deferred |

---

## 6. Agent prompts (parallel wave execution)

Three agents run in Wave 1 simultaneously. Wave 2 (Agent 4) runs only after all three Wave 1 agents report done.

---

### Agent 1 prompt — D1: Subject Hub section tabs

```
You are working on the Android native app at android-native/ inside the monorepo at C:\Users\ASUS\Desktop\rn.

Read these files before touching anything:
  docs/guides/native-study-parity-plan.md           ← full plan (read section D1)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumScreen.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/SyllabusModels.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt  (read Routes object only — lines 1-200)

Your task: implement D1 from the plan.

Inside CurriculumScreen.kt, find the private composable SubjectHubSurface. Add a horizontal
ScrollableTabRow (Material3) directly below the SubjectSectionNav call with these 5 tabs in order:
  0 Chapters  (default, selected on first open)
  1 Syllabus
  2 Theory & PYQs
  3 Mind Map
  4 Practicals  (shown for all subjects; for non-science subjects it shows a "not available" message)

Tab 0 (Chapters): render the existing unit-cards list content that is already in SubjectHubSurface.
Tab 1 (Syllabus): render OfficialSyllabusPanelCard expanded — same data already loaded in state.units.
Tab 2 (Theory & PYQs): call onNavigatePath("/${entry.classSlug}/${entry.subjectSlug}/theory") which
  resolves to the existing THEORY surface via CurriculumRouteMap — do NOT duplicate theory rendering.
Tab 3 (Mind Map): call onNavigatePath("/mindmap?subject=${entry.subjectSlug}") which routes to
  the existing MindmapScreen.
Tab 4 (Practicals): call onNavigatePath("/practical/${entry.subjectSlug}") for science subjects
  (physics, chemistry, biology). For other subjects show a Text "Practicals are not available for
  this subject."

Use rememberSaveable { mutableIntStateOf(0) } for the selected tab index so it survives recomposition.
Animate the content area with AnimatedContent(targetState = selectedTab).

Do not change any other composable in the file. Do not change RnNavHost.kt.
Do not add new imports beyond what is needed for ScrollableTabRow, Tab, AnimatedContent,
rememberSaveable, mutableIntStateOf.

After editing, report:
  - Every line range you changed
  - File classification: CurriculumScreen.kt is [IMPORTANT CORE FILE]
  - Confirm you did NOT touch RnNavHost.kt, ChapterDetailScreen.kt, TopicScreen.kt
```

---

### Agent 2 prompt — D2: ChapterDetailScreen

```
You are working on the Android native app at android-native/ inside the monorepo at C:\Users\ASUS\Desktop\rn.

Read these files before touching anything:
  docs/guides/native-study-parity-plan.md           ← full plan (read section D2)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/StudyUnitScreen.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/StudyUnitViewModel.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumScreen.kt  (read OfficialSyllabusPanelCard, UnitCard composables)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/SyllabusModels.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/  (MobileUnitDto, MobileTopicDto — read whatever DTOs exist)
  android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/SyllabusRepository.kt

Your task: create a new file at
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/ChapterDetailScreen.kt

It is a Composable screen (no ViewModel needed — accept all data as params or load via
hiltViewModel of the EXISTING SyllabusViewModel).

Function signature:
  @Composable
  fun ChapterDetailScreen(
      classSlug: String,
      subjectSlug: String,
      unitId: String,
      onBack: () -> Unit = {},
      onOpenTopic: (classSlug: String, subjectSlug: String, unitId: String, topicSlug: String) -> Unit = { _, _, _, _ -> },
      onNavigatePath: (String) -> Unit = {},
      viewModel: SyllabusViewModel = hiltViewModel(),
  )

Content layout (top to bottom, inside a Scaffold with TopAppBar):
  1. TopAppBar: back arrow + unit title
  2. OfficialSyllabusPanelCard (collapsible) — reuse the existing composable from CurriculumScreen.kt,
     pass the single unit as a one-item list
  3. Section heading "Topics (N)" with a subtitle
  4. Topic cards list — one LazyColumn item per topic in unit.topicEntries (or topicCount if entries
     not available). Each card shows:
       - Topic number chip  "Topic #N"
       - Topic title (bold)
       - Four feature pills: Concept Notes / 3D Diagram / Mindmap / Formulas
       - Arrow button "Open Notes →"
     On click: call onOpenTopic(classSlug, subjectSlug, unitId, topic.slug)
  5. Resources strip at the bottom: a card with title "Chapter Resources" and a single
     OutlinedButton "Open in full web view" that calls
     onNavigatePath("/${classSlug}/${subjectSlug}/chapters/${unitId}") — this opens the
     existing EmbeddedWebsiteContent fallback for the resources section.

Load data: call viewModel.loadUnits(subjectSlug, classSlug) in LaunchedEffect. Use
state.units to find the matching unit by id. Show CircularProgressIndicator while loading.

Do not modify any existing file. Do not touch RnNavHost.kt.

After creating the file, report:
  - Full path of the new file
  - File classification: ChapterDetailScreen.kt is [IMPORTANT CORE FILE]
  - Confirm you did NOT touch CurriculumScreen.kt, RnNavHost.kt, TopicScreen.kt
```

---

### Agent 3 prompt — D3: TopicViewModel + TopicScreen

```
You are working on the Android native app at android-native/ inside the monorepo at C:\Users\ASUS\Desktop\rn.

Read these files before touching anything:
  docs/guides/native-study-parity-plan.md           ← full plan (read section D3 carefully)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/StudyUnitScreen.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/StudyUnitViewModel.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/reader/NoteReader.kt  (or wherever NoteReader lives — search for it)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/PracticeHubScreen.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/journal/JournalScreen.kt  (first 20 lines only — to know its route)
  android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/SyllabusRepository.kt
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumAccess.kt

Your task: create TWO new files.

--- FILE 1: TopicViewModel.kt ---
Path: android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicViewModel.kt

@HiltViewModel class. State data class TopicUiState with fields:
  loading: Boolean = true
  error: String? = null
  classSlug: String = ""
  subjectSlug: String = ""
  unitId: String = ""
  topicSlug: String = ""
  topicTitle: String = ""
  webPath: String = ""           ← fallback URL e.g. /class-11-notes/physics/chapters/unit/topics/slug
  noteTitle: String = ""
  noteIntro: String = ""
  sections: List<ReaderSectionUi> = emptyList()   ← reuse the existing ReaderSectionUi from StudyUnitViewModel
  selfCheckQuestions: List<SelfCheckQuestion> = emptyList()
  relatedTopics: List<String> = emptyList()
  boundsAndLimits: List<String> = emptyList()
  examTips: List<String> = emptyList()
  fromCache: Boolean = false

data class SelfCheckQuestion(val question: String, val answer: String)

fun load(classSlug: String, subjectSlug: String, unitId: String, topicSlug: String):
  - Build webPath = "/$classSlug/$subjectSlug/chapters/$unitId/topics/$topicSlug"
  - Reuse the SAME repository chain as StudyUnitViewModel.load() to fetch the note content
    (catalog lookup → r-notes fetch → Room cache fallback).
  - Parse self-check questions: look for a "self-check" or "selfCheck" field in the
    RavikishanContentFile; fall back to empty list.
  - Parse related, bounds, examNotes fields from RavikishanConceptField if present.
  - Emit state updates as data arrives.

--- FILE 2: TopicScreen.kt ---
Path: android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicScreen.kt

@Composable function:
  fun TopicScreen(
      classSlug: String,
      subjectSlug: String,
      unitId: String,
      topicSlug: String,
      onBack: () -> Unit = {},
      onNavigatePath: (String) -> Unit = {},
      viewModel: TopicViewModel = hiltViewModel(),
  )

Layout:
  Scaffold with TopAppBar (back arrow + topicTitle).
  Below the app bar: a ScrollableTabRow with 8 tabs:
    0 Details
    1 Quick 3
    2 Related
    3 Bounds & Limits
    4 Exam Tips
    5 MCQs
    6 Resources
    7 Journal

Tab content (AnimatedContent on selectedTab):
  0 Details:
      If state.sections is not empty → render NoteReader(sections = state.sections) with MathText.
      Else if state.loading → CircularProgressIndicator centered.
      Else → EmbeddedWebsiteContent(path = state.webPath, ...) as fallback.

  1 Quick 3 Self-check:
      If state.selfCheckQuestions is empty → Text("Self-check questions coming soon for this topic.")
      Else → show 3 cards. Each card: question text, an expand toggle, answer text revealed on tap.

  2 Related Topics:
      If state.relatedTopics is empty → Text("No related topics mapped yet.")
      Else → FlowRow of AssistChip items for each related topic string.

  3 Bounds & Limits:
      If state.boundsAndLimits is empty → Text("No boundary conditions documented yet.")
      Else → LazyColumn of bullet rows.

  4 Exam Tips:
      Wrap in AccessGate(minTier = StudyAccessLevel.PLUS).
      If state.examTips is empty → Text("Exam tips coming soon.")
      Else → LazyColumn of bullet rows with a star icon per row.

  5 MCQs:
      EmbeddedWebsiteContent(path = "/ai-quiz?topic=${topicSlug}&subject=${subjectSlug}", ...)
      (The AI quiz surface is already native; this opens it scoped to the topic.)

  6 Resources:
      EmbeddedWebsiteContent(path = state.webPath + "#resources", ...)

  7 Journal:
      Card with text "Your study journal" and a Button("Open Journal") that calls
      onNavigatePath("/journal").

Use rememberSaveable { mutableIntStateOf(0) } for selected tab.
Call viewModel.load(classSlug, subjectSlug, unitId, topicSlug) in LaunchedEffect(topicSlug).

Do not modify any existing file. Do not touch RnNavHost.kt.

After creating the files, report:
  - Full paths of both new files
  - File classification: both are [IMPORTANT CORE FILE]
  - Confirm you did NOT touch CurriculumScreen.kt, RnNavHost.kt, ChapterDetailScreen.kt
```

---

### Agent 4 prompt — D4: Route wiring + version bump
### ⚠️ Run ONLY after Agents 1, 2, and 3 all report done.

```
You are working on the Android native app at android-native/ inside the monorepo at C:\Users\ASUS\Desktop\rn.

Read these files before touching anything:
  docs/guides/native-study-parity-plan.md           ← full plan (read section D4)
  android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt  (full file)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/ChapterDetailScreen.kt  (new file from Agent 2)
  android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicScreen.kt          (new file from Agent 3)
  android-native/app/build.gradle.kts

Your task: wire all new screens into RnNavHost and bump the version. Four targeted changes only.

CHANGE 1 — Add two new route constants in the Routes object:
  const val CHAPTER_DETAIL = "chapter-detail/{classSlug}/{subjectSlug}/{unitId}"
  const val TOPIC = "topic/{classSlug}/{subjectSlug}/{unitId}/{topicSlug}"

  Add two helper functions:
  fun chapterDetail(classSlug: String, subjectSlug: String, unitId: String) =
      "chapter-detail/${Uri.encode(classSlug)}/${Uri.encode(subjectSlug)}/${Uri.encode(unitId)}"
  fun topic(classSlug: String, subjectSlug: String, unitId: String, topicSlug: String) =
      "topic/${Uri.encode(classSlug)}/${Uri.encode(subjectSlug)}/${Uri.encode(unitId)}/${Uri.encode(topicSlug)}"

CHANGE 2 — Add two new composable destinations inside the NavHost block.
  For CHAPTER_DETAIL:
    composable(
        route = Routes.CHAPTER_DETAIL,
        arguments = listOf(
            navArgument("classSlug") { type = NavType.StringType },
            navArgument("subjectSlug") { type = NavType.StringType },
            navArgument("unitId") { type = NavType.StringType },
        ),
    ) { backStackEntry ->
        val classSlug = backStackEntry.arguments?.getString("classSlug").orEmpty()
        val subjectSlug = backStackEntry.arguments?.getString("subjectSlug").orEmpty()
        val unitId = backStackEntry.arguments?.getString("unitId").orEmpty()
        ChapterDetailScreen(
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            unitId = unitId,
            onBack = { navController.popBackSafely() },
            onOpenTopic = { cs, ss, ui, ts ->
                navController.navigate(Routes.topic(cs, ss, ui, ts))
            },
            onNavigatePath = openWebOrNative,
        )
    }

  For TOPIC:
    composable(
        route = Routes.TOPIC,
        arguments = listOf(
            navArgument("classSlug") { type = NavType.StringType },
            navArgument("subjectSlug") { type = NavType.StringType },
            navArgument("unitId") { type = NavType.StringType },
            navArgument("topicSlug") { type = NavType.StringType },
        ),
    ) { backStackEntry ->
        val classSlug = backStackEntry.arguments?.getString("classSlug").orEmpty()
        val subjectSlug = backStackEntry.arguments?.getString("subjectSlug").orEmpty()
        val unitId = backStackEntry.arguments?.getString("unitId").orEmpty()
        val topicSlug = backStackEntry.arguments?.getString("topicSlug").orEmpty()
        TopicScreen(
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            unitId = unitId,
            topicSlug = topicSlug,
            onBack = { navController.popBackSafely() },
            onNavigatePath = openWebOrNative,
        )
    }

CHANGE 3 — In WebParity.live map, add:
  "/class-11-notes/{subject}/chapters/{unit}" to Routes.CHAPTER_DETAIL,
  "/class-12-notes/{subject}/chapters/{unit}" to Routes.CHAPTER_DETAIL,
  "/class-11-notes/{subject}/chapters/{unit}/topics/{topic}" to Routes.TOPIC,
  "/class-12-notes/{subject}/chapters/{unit}/topics/{topic}" to Routes.TOPIC,

CHANGE 4 — In app/build.gradle.kts, change:
  versionCode = 57  →  versionCode = 58

Do not change any composable logic or screen files. Only RnNavHost.kt and build.gradle.kts.

After editing, report:
  - Every line range you changed in RnNavHost.kt
  - Confirm versionCode is now 58
  - File classification: RnNavHost.kt and build.gradle.kts are [IMPORTANT CORE FILE]
  - Confirm you did NOT touch CurriculumScreen.kt, ChapterDetailScreen.kt, TopicScreen.kt, TopicViewModel.kt
```

---

## 7. Implementation status

| Item | Status |
|---|---|
| `GET /api/mobile/units` — real topics + hours | ✅ Done |
| `GET /api/mobile/notes/concept` — concept by topicSlug | ✅ Done |
| `GET /api/mobile/android-version` — env-driven update check | ✅ Done |
| `TopicViewModel.kt` — all fields parsed | ✅ Done |
| `TopicScreen.kt` — all 8 tabs, native MCQs, tier gates | ✅ Done |
| `ChapterDetailScreen.kt` — real topic cards | ✅ Done |
| `SubjectHubSurface` — 5-tab ScrollableTabRow | ✅ Done |
| `RnNavHost.kt` — both routes + tier gates registered | ✅ Done |
| `versionCode` | ✅ 59 |
| Backend tests — units, notes catalog, android-version | ✅ Done |
| Backend integration test for `/concept` (20 cases) | ✅ Done — `tests/integration/mobile-notes-concept.test.ts` |
| Journal tab tier (PLUS in-screen, matches web content-tabs.tsx) | ✅ Correct — `/journal` route at shell level is PRO (separate gate) |

**Next step:** build APK → install on MuMu (5554) → verify Learn → Class 11 → subject → unit → topic → all tabs.

---

## 8. File classification

| File | Class |
|---|---|
| `CurriculumScreen.kt` | **[IMPORTANT CORE FILE]** |
| `ChapterDetailScreen.kt` (new) | **[IMPORTANT CORE FILE]** |
| `TopicScreen.kt` (new) | **[IMPORTANT CORE FILE]** |
| `TopicViewModel.kt` (new) | **[IMPORTANT CORE FILE]** |
| `RnNavHost.kt` | **[IMPORTANT CORE FILE]** |
| `app/build.gradle.kts` | **[IMPORTANT CORE FILE]** |
