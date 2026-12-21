# Ravikisan's Platform | App architecture plan

## Android 1.0.012 (71) · 21 December 2026

Codex completed the shared navigation, typography and settings changes. All 54 focused Android tests and both repository checks passed. Back closes the innermost active view first. Home anchors tab navigation after onboarding. Reading pages use a compact Back control, and Settings keeps its own controls visible during scrolling. The note editor asks before discarding unsaved edits.

## Android 1.0.011 (70) · 21 December 2026

Codex completed the Android and API implementation. Release verification is in progress.

- Home links to Learn, My Notes, Community, My Space and Help & Support. Existing route access checks still apply.
- Community keeps the public feed and lounge separate from Friends and Chats. Students exchange a code and accept a request before sharing messages or revision challenges.
- Help & Support groups the searchable guide, contact form and ticket history. Owners can answer tickets from the same inbox. Owners have no special access to friend chats.
- The API authorizes each read and write. Firestore holds membership, ticket subjects, state, revision pointers and encryption keys. R2 holds encrypted message pages. A conflicting update leaves the current revision intact and asks the sender to retry.
- Local checks passed for Android compilation, ticket isolation, friend consent, blocking, concurrent writes and an encrypted R2 round trip. Signed app installation and multi-account device testing are separate release checks.

**20 December 2026 · Implementation record · Web and native Android**
Codex is the implementation owner. Navigation and study changes are implemented locally. The sections below record the design and release criteria. Device checks, live account verification and rollout remain pending.

The web menu is enabled by default. Build with `NEXT_PUBLIC_STUDY_NAV=0` to restore legacy menu placement. Web profile discovery follows the existing Plus section and live overrides. Native My Space retains Member account and sign-out access.

## 1. How the app should feel

A student should be able to answer three questions immediately. “Where did I stop? What should I learn next? How do I know I understood it?”

Keep the five existing tab destinations in order. Use **My Space** as the proposed label for the current Info workspace. Reserve **My Profile** for the private record inside it. Keep all five destinations subject to the existing visibility rules.

| Order | Main destination | First screen, in reading order | Primary action |
| --- | --- | --- | --- |
| 1 | **Home** · `/home` | Resume → today's plan → due review → progress summary | Continue the last eligible activity, or set a goal on first use |
| 2 | **Learn** · `/subjects` | Selected class and subjects → Practice & review → Exams → Labs → Library | Open the next topic or choose a subject |
| 3 | **AI Tools** · `/ai` | Ask Veer → subject help → specialist tools → history | Ask about the current topic |
| 4 | **Community** · `/ai/community` | Feed → Study Spaces → chat and people | Read a discussion or ask a question when permitted |
| 5 | **My Space** · `/profile` | Personal library → study summary → people → profile and account | Reopen saved work or manage the account |

**Across the app** keep Search and Inbox in the header where eligible. Put Help and platform updates in a consistent utility menu. Keep public information in the public header and footer. Keep owner controls in their existing restricted workspace. The full index retains its own access requirements.

### The learning hierarchy

```text
Home
  Continue studying ─────────────────┐
Learn                                │
  Class 6–12 → Subject → Unit → Topic ◄┘
    Topic
      1. Understand     One explanation and a worked example when available
      2. Explore        Relevant diagram, mind map, graph or lab
      3. Practise       Topic questions, past questions or writing
      4. Review         Result → explanation → retry or schedule review
      5. Continue       Next syllabus topic or return to the plan
  Exam preparation → Track → Exam resources → Mock → Results → Review
  Library → Reference or resource → Related topic
```

Use the official order in `frontend/lib/core/syllabus.ts` and the existing link selection in `frontend/lib/note-routes.ts`. Keep language-specific companion views. Show only relevant resources. Skip empty sections and never invent a lesson or force a lab into a language topic.

**Example journey** — A Class 11 student opens Physics, selects the next unit and resumes a topic. They open a related graph, return to the same reading position, complete a question and review a wrong answer. Home then offers the unfinished review or the next topic. AI and discussion are optional side trips with a return path.

### Screen rules

- **Home** answers “what now?” Keep the full dashboard at `/dashboard` for detail. Use onboarding to set initial goals, Goals to edit them, Planner for the week and Schedule for the calendar. Show up to four relevant shortcuts, with access to the rest through their hubs.
- **Learn** gives Practice & review a prominent place beside subjects. Label the choices by task. Practice supports MCQs and writing, Quiz Bank opens fixed sets, Adaptive Quiz opens Veer, and Mock Exams simulate a timed exam. Surface mistakes and due reviews before another attempt.
- **Reader** uses the existing academic document layout and one theory body. Keep breadcrumbs, a clear next action and contextual Help, Save and Ask controls. Preserve selected class, filters, scroll position and Back behavior.
- **Community** names the feed and subject spaces separately. Keep messages in Community and personal annotations private. Posting, replies and moderation follow their own permissions.
- **Layout** uses the same order in the desktop sidebar, tablet rail and phone tabs. A short header, one page heading and one primary action per task area leave room for content. Avoid overlapping floating controls. Support keyboard focus, screen readers, large text and accessible contrast.
- **States** distinguish loading, first use, no results, offline, failed requests and restricted access. Offer a relevant next step such as Retry, Sign in or View plans. Never show a plan restriction as a pending feature or advertise local-only work as synced.

## 2. What to fix first

These are source findings. Live overrides, deployed data, device behavior and usage frequency still need validation.

| Priority | Evidence in the current app | Proposed correction and proof |
| --- | --- | --- |
| P0 | `frontend/lib/core/navigation.ts` gives `/changelog` a Member minimum. The web page explicitly requires Plus in `frontend/app/(app)/changelog/page.tsx`. | Align discovery metadata with the Plus gate. Keep the locked or sign-in state for ineligible viewers. Check direct links, menus and native responses for all tiers. |
| P0 | Web navigation and Android tabs mark `/profile` Member. Both section registries mark it Plus. The web shell uses section rules and live overrides. | Confirm the intended workspace minimum against the approved access policy before changing it. Preserve enforcement meanwhile. Test private record, edit, public profile and account recovery separately. |
| P0 | `quickLinkShownForTier` uses static defaults while `BottomTabBar` also reads section overrides for dimming. The shell uses the longest matching section plus page gates. | Resolve visibility and lock state from the same effective metadata. Test an override in both directions, a nested path and a direct URL. Keep server checks independent. |
| P1 | Both `sections.ts` and Android `NavRegistry.kt` call `/legend` and `/formulas` Formula Sheets. The legend page describes legends and key facts. | Label `/legend` “Legends & Key Facts” and reserve “Formula Sheets” for `/formulas`. Update spotlight copy and index labels together. Keep both URLs and section IDs. |
| P1 | The primary group contains 26 registered entries, including support and billing. Some are already hidden. The eight quick links always favor Classes 11 and 12. | Separate shortcuts from ownership. Prefer the learner's selected class and due work. Check first use, Classes 6 and 12, and a learner without a selected class. |
| P1 | `/profile` is variously called Info and My Profile. Its component opens `InfoWorkspace` before the private record. The shell gate can show “Will be available here soon” for locked content. | Use consistent names across clients. Show the actual restriction and an appropriate action. Verify Back returns from the private record to the workspace. |
| P2 | `CORE_FILES.md` calls referrals a placeholder but `frontend/components/study/referrals-view.tsx` calls `getMyReferrals`. The Android README's dev identity differs from the production application ID in Gradle. | Update documentation against the running feature and current build configuration. Keep the Compose namespace distinct from the install ID. Verify referral loading, failure and success before describing availability. |

## 3. Technical architecture

Keep Next.js and Android Compose as separate clients over the existing Express application. Organize changes by feature with explicit boundaries. Keep the current deployment model.

```text
Web app shell                         Android Compose shell
  Next.js pages and features            RnNavHost and feature screens
               ↘                       ↙
           Shared destination IDs and API contracts
                   ↓ for network operations
       Express middleware → API routers → domain services
                     ↓                    ↓
       Data and storage adapters       AI, search and messaging

Syllabus + authored material → validated builds → web readers and Android assets
```

| Layer | Responsibility and code boundary |
| --- | --- |
| Navigation | Keep `frontend/lib/core/navigation.ts` for destinations, `sections.ts` for tier defaults and overrides, `site-index.ts` for discovery and deep content. Preserve the eight existing section IDs and persisted collapse state. Add display groups independently of those IDs. |
| Cross-platform contract | Start with a test export of stable destination ID, canonical path, parent, label, visibility, default access, alias and platform support. Compare with `NavRegistry.kt` and `RnNavHost.kt`. Share serializable types through `packages/shared` as needed. Keep React icons and Compose resources local. Avoid a third manually edited menu. |
| Presentation | Compose pages from `frontend/features/` and reuse `frontend/components/layout/app-shell.tsx`. Keep the shared reader in `frontend/features/docs/`. Scope Android changes to `android-native/app/src/main/java/com/ravikisan/platform/compose/`, especially `ui/components/shell/` and `navigation/`. |
| Learning state | Reuse existing progress, practice history, saved work and review sources. Home reads summaries. A completed attempt has one owner and one stable ID so retries cannot double-count. Distinguish local, pending and synced work. Scope caches by account and clear displayed state on account change. |
| APIs | Keep middleware in `backend/src/app.ts` and route assembly in `backend/src/api/index.ts`. Preserve registration order, mobile and v2 compatibility. Auth, content, practice, AI, user, social, admin and platform services own their workflows. Mobile reuses domain logic. |
| Data | Follow `docs/architecture/data-ownership.md`. Firebase Auth owns identity, Postgres owns profile, entitlement and relational records, R2 holds new files, Firestore holds notification and session mirrors. Verify migration 024 before relying on community space writes. Reconcile failed file and record updates. |
| Access | Evaluate Guest → Member → Plus → Pro → Owner with existing exceptions, account checks, overrides and page gates. Keep per-use credits separate from plan eligibility. Preserve hidden destinations, locked previews and owner isolation. Verify every protected operation on the server. |

## 4. Delivery sequence

| Step | Owner | Work and exit condition |
| --- | --- | --- |
| 0 · Inventory | Product + QA | Baseline the route map below. Capture current menu, page, API and deep-link behavior per tier. Record exceptions, aliases, active overrides and current study flows. |
| 1 · Correctness | Web + Android + API | Add regression cases for the P0 conflicts. Confirm the profile decision, align effective labels and access indicators, then fix legend and formula copy. No access expansion. |
| 2 · Shell | Web + Android | Implement the shared grouping and secondary menus behind a reversible setting. Keep URLs, existing tier homes and old saved sidebar keys. Confirm every eligible destination remains reachable. |
| 3 · Learning journey | Learning + practice | Pilot one Class 11 topic and one lower-grade topic through resume, reader, practice, mistakes and review. Exercise a language topic and an exam track. Expand after the return path and saved progress pass. |
| 4 · Remaining surfaces | Feature owners | Apply shared patterns to AI, Community, My Space, support and public pages. Validate posting, personal notes, account switching, notifications, credit history and offline recovery. Keep admin separate. |
| 5 · Release | QA + release owner | Compare both clients, measure task completion and failed opens against baseline, then roll out gradually. Revert the presentation setting for inaccessible links, lost progress or broken Back behavior. Retain the corrected access gates. |

### Verification before rollout

1. Start with `frontend/tests/lib/navigation.test.ts`, `site-index-coverage.test.ts`, `route-links.test.ts`, `core/access-level.test.ts` and `frontend/tests/components/navigation-accessibility.test.tsx`. Add coverage for parent assignment, exceptions, overrides and stable active tabs. Run `npm run test:affected -- frontend/lib/core/navigation.ts frontend/lib/core/sections.ts frontend/lib/core/site-index.ts` for those edits, then `npm run check`.
2. Run `node scripts/ci/native-parity-check.mjs` and review every exception. Run Android `SmokeNavigationTest` and `CriticalUserJourneyTest` on a device or emulator. Match destination, label, access response and Back behavior. Counts alone cannot verify parity.
3. Use browser tests on phone, tablet and desktop for guest entry, sign-in and return, first study session, resume, AI return, a failed attempt and retry, Community, private account data and owner isolation. Check keyboard and large text. Test the same flows after offline reconnect and account switching.
4. Require zero unassigned registered links, zero unexplained access differences, no duplicate attempt on retry and no lost position after a resource detour. Verify the eligible learner can open Practice from Learn in one action. Compare time to resume and rate of failed destination opens with the baseline.
5. When implementing, record approved architecture changes in `PROJECT_STATUS.md` and `CORE_FILES.md`. Publish user-facing changes to both changelogs under the existing Plus gate. Follow the Android version rule before any release build.

## 5. Destination map

This planning snapshot assigns each of the **186 distinct web navigation links** to one primary location. Contextual shortcuts can point to any eligible destination. The counts describe registry entries, not all pages, API routes, native screens or visible menu rows. The running registry remains authoritative.

| Area | Destinations | Count |
| --- | --- | ---: |
| Home | Today & planning · Progress & recognition | 14 |
| Learn | Browse curriculum · School curriculum · Practice & review · Exams & career tracks · Explore & experiment · Reference library · Subject guides · World knowledge | 112 |
| AI Tools | Ask & understand · Workspace & history | 14 |
| Community | Feed, spaces & people | 3 |
| My Space | Personal library · Account & membership | 10 |
| Shared | Find & open · Inbox & support | 10 |
| Public | Explore the platform · Legal & trust | 20 |
| Owner | Operations | 3 |
| **Total** | **Assigned once** | **186** |

<details>
<summary>Home · 14 links</summary>

**Today & planning**

`/home` · `/dashboard` · `/onboarding` · `/goals` · `/planner` · `/schedule` · `/exam-countdown`

**Progress & recognition**

`/progress` · `/analytics` · `/report-card` · `/streaks` · `/achievements` · `/certificates` · `/leaderboard`

</details>

<details>
<summary>Learn · 112 links</summary>

**Browse curriculum**

`/subjects` · `/levels` · `/syllabus` · `/syllabus/additions` · `/notes` · `/lessons`

**Class 6**

`/class-6-notes` · `/class-6-notes/nepali-6` · `/class-6-notes/english-6` · `/class-6-notes/mathematics-6` · `/class-6-notes/science-6` · `/class-6-notes/social-studies-6`

**Class 7**

`/class-7-notes` · `/class-7-notes/nepali-7` · `/class-7-notes/english-7` · `/class-7-notes/mathematics-7` · `/class-7-notes/science-7` · `/class-7-notes/social-studies-7`

**Class 8**

`/class-8-notes` · `/class-8-notes/nepali-8` · `/class-8-notes/english-8` · `/class-8-notes/mathematics-8` · `/class-8-notes/science-8` · `/class-8-notes/social-studies-8`

**Class 9**

`/class-9-notes` · `/class-9-notes/nepali-9` · `/class-9-notes/english-9` · `/class-9-notes/mathematics-9` · `/class-9-notes/science-9` · `/class-9-notes/social-studies-9`

**Class 10**

`/class-10-notes` · `/class-10-notes/nepali-10` · `/class-10-notes/english-10` · `/class-10-notes/mathematics-10` · `/class-10-notes/science-10` · `/class-10-notes/social-studies-10`

**Class 11**

`/class-11-notes` · `/class-11-notes/physics` · `/class-11-notes/physics/theory` · `/class-11-notes/chemistry` · `/class-11-notes/chemistry/theory` · `/class-11-notes/biology` · `/class-11-notes/biology/theory` · `/class-11-notes/mathematics` · `/class-11-notes/mathematics/theory` · `/class-11-notes/english` · `/class-11-notes/english/theory` · `/class-11-notes/nepali` · `/class-11-notes/nepali/theory`

**Class 12**

`/class-12-notes` · `/class-12-notes/physics` · `/class-12-notes/physics/theory` · `/class-12-notes/chemistry` · `/class-12-notes/chemistry/theory` · `/class-12-notes/biology` · `/class-12-notes/biology/theory` · `/class-12-notes/mathematics` · `/class-12-notes/mathematics/theory` · `/class-12-notes/english` · `/class-12-notes/english/theory` · `/class-12-notes/nepali` · `/class-12-notes/nepali/theory`

**Practice & review**

`/practice` · `/quiz` · `/ai-quiz` · `/practice/history` · `/ai-quiz/history` · `/practice/mistakes` · `/revision` · `/srs` · `/pyqs`

**Exams & career tracks**

`/exams` · `/exams/neb` · `/mock-exams` · `/cee-entrance` · `/ioe-entrance` · `/loksewa` · `/loksewa/geography-of-nepal` · `/loksewa/history` · `/loksewa/environment`

**Explore & experiment**

`/lab` · `/lab/3d` · `/lab/bio-3d-organelles` · `/lab/theory` · `/practical` · `/periodic-table` · `/ad-p-table` · `/graphs` · `/science-graph-bank` · `/mindmap` · `/mind-studio`

**Reference library**

`/legend` · `/formulas` · `/theorems` · `/derivations` · `/resources` · `/resources/physics-xi` · `/resources/mathematics-xi` · `/pdfs`

**Subject guides**

`/knowledge` · `/knowledge/pro` · `/knowledge/numerical-physics` · `/knowledge/numerical-chemistry` · `/knowledge/biology-diagrams` · `/knowledge/grammar` · `/knowledge/writing` · `/knowledge/byakaran` · `/knowledge/analytical-geometry`

**World knowledge**

`/world-knowledge` · `/world-knowledge/general-knowledge` · `/world-knowledge/current-affairs` · `/world-knowledge/global-topics`

</details>

<details>
<summary>AI Tools · 14 links</summary>

**Ask & understand**

`/ai` · `/chat` · `/ask` · `/chat/nepali` · `/chat/grammar` · `/ai/tutor` · `/ai/math` · `/ai/deep-dive` · `/ai/diagrams` · `/ai/search`

**Workspace & history**

`/ai/workspace` · `/ai/subjects` · `/ai/quad` · `/ai/history`

</details>

<details>
<summary>Community · 3 links</summary>

**Feed, spaces & people**

`/ai/community` · `/community` · `/users`

</details>

<details>
<summary>My Space · 10 links</summary>

**Personal library**

`/my-notes` · `/journal` · `/bookmarks` · `/downloads`

**Account & membership**

`/profile` · `/profile/edit` · `/settings` · `/credits` · `/billing` · `/referrals`

</details>

<details>
<summary>Shared · 10 links</summary>

**Find & open**

`/search` · `/site-index`

**Inbox & support**

`/notifications` · `/notice` · `/announcements` · `/changelog` · `/feedback` · `/status` · `/help` · `/contact`

</details>

<details>
<summary>Public · 20 links</summary>

**Explore the platform**

`/about` · `/what-it-has` · `/features` · `/how-it-works` · `/blog` · `/neb-updates` · `/official-sources` · `/school` · `/teachers` · `/parents` · `/plans` · `/sitemap-page`

**Legal & trust**

`/legal/privacy` · `/legal/terms` · `/legal/cookies` · `/legal/purchases` · `/legal/data-safety` · `/legal/content-rating` · `/legal/attribution` · `/legal/takedown`

</details>

<details>
<summary>Owner · 3 links</summary>

**Operations**

`/owner` · `/owner/users` · `/controller`

</details>

### Routes outside this count

- **Public entry and account recovery** — Keep `/`, sign-in, signup, callback, password recovery and legacy welcome redirects in the account flow. Preserve the intended return destination and tier-home routing.
- **Learning detail** — Keep the existing Class 11 and 12 portals, dynamic topic and tag pages, unit and topic notes, proofs, graphs, labs, quiz results and exam detail under their parent task. Use the site index for deep coverage.
- **Community and profile detail** — Keep post, composer, people, public profile and chat links with their parent features. Preserve the existing `/messages` redirect to Community chat.
- **Specialist portals** — Keep existing IOE, Loksewa, Engineering/NEC and Ad P Table standalone resources reachable through their relevant exam or reference context. Check their return paths separately.
- **Operations and system pages** — Keep `/admin` and its audit, flag, limit and tier screens behind owner checks. Handle offline, error, test and machine-readable endpoints outside learner menus.

## Implementation inventory

All 69 paths below are **[IMPORTANT CORE FILE]**. No **[CONTENT FILE]** changes belong to this implementation. This list covers the study navigation work only. It excludes other work in the same checkout.

<details>
<summary>Changed application, test and documentation paths</summary>

- `CORE_FILES.md`
- `PLANS.md`
- `PROJECT_STATUS.md`
- `android-native/README.md`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/core/i18n/RnStrings.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/shell/NavRegistry.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/HomeScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/HomeViewModel.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/SettingsScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumScreen.kt`
- `android-native/app/src/test/java/com/ravikisan/platform/compose/ui/components/shell/NavRegistryTest.kt`
- `backend/src/api/mobile/thin-surfaces.ts`
- `backend/tests/integration/mobile-wave2.test.ts`
- `frontend/app/(app)/changelog/page.tsx`
- `frontend/app/(app)/class-10-notes/[subject]/page.tsx`
- `frontend/app/(app)/class-6-notes/[subject]/page.tsx`
- `frontend/app/(app)/class-7-notes/[subject]/page.tsx`
- `frontend/app/(app)/class-8-notes/[subject]/page.tsx`
- `frontend/app/(app)/class-9-notes/[subject]/page.tsx`
- `frontend/app/(app)/legend/page.tsx`
- `frontend/app/(app)/profile/page.tsx`
- `frontend/app/(app)/subjects/page.tsx`
- `frontend/components/content/topic-vertical-notes.tsx`
- `frontend/components/home/home-syllabus-progress.tsx`
- `frontend/components/home/tier-interfaces.tsx`
- `frontend/components/layout/app-shell.tsx`
- `frontend/components/layout/bottom-tab-bar.tsx`
- `frontend/components/layout/footer.tsx`
- `frontend/components/layout/mobile-nav.tsx`
- `frontend/components/layout/sidebar-navigation.tsx`
- `frontend/components/layout/study-menu-list.tsx`
- `frontend/components/layout/user-nav.tsx`
- `frontend/components/study/community-view.tsx`
- `frontend/components/study/dashboard-view.tsx`
- `frontend/features/ai/components/ai-tools-directory.tsx`
- `frontend/features/community/community-subnav.tsx`
- `frontend/features/credits/spark-gate.tsx`
- `frontend/features/profile/info-boards.tsx`
- `frontend/features/profile/info-catalog.ts`
- `frontend/features/profile/info-workspace.tsx`
- `frontend/features/profile/private-profile-dashboard.tsx`
- `frontend/features/progress/catalog.ts`
- `frontend/features/study-plan/study-plan.ts`
- `frontend/features/syllabus/components/topic-detail-view.tsx`
- `frontend/features/syllabus/next-topic.ts`
- `frontend/lib/api/credits.ts`
- `frontend/lib/core/navigation.ts`
- `frontend/lib/core/sections.ts`
- `frontend/lib/core/site-index.ts`
- `frontend/lib/core/study-navigation.ts`
- `frontend/lib/deploy-version.ts` (generated by the preview hook and shared with concurrent work)
- `frontend/tests/components/home/tier-surfaces.test.tsx`
- `frontend/tests/components/layout/footer.test.tsx`
- `frontend/tests/components/layout/header-theme-search.test.tsx`
- `frontend/tests/components/navigation-accessibility.test.tsx`
- `frontend/tests/components/profile/nav-links.test.tsx`
- `frontend/tests/components/profile/privacy-matrix.test.tsx`
- `frontend/tests/components/profile/profile-integration.test.tsx`
- `frontend/tests/components/profile/profile-page.test.tsx`
- `frontend/tests/components/subjects/subjects-page.test.tsx`
- `frontend/tests/features/home-public.test.tsx`
- `frontend/tests/features/home-subject-rails-skeleton.test.ts`
- `frontend/tests/features/next-topic.test.ts`
- `frontend/tests/features/spark-gate.test.tsx`
- `frontend/tests/lib/navigation.test.ts`
- `frontend/tests/lib/note-reveal.test.ts`
- `frontend/tests/lib/progress/catalog.test.ts`
- `frontend/tests/lib/study-navigation.test.ts`

</details>
