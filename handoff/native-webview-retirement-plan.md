# Native WebView Retirement Plan

Goal: every screen a learner uses is rendered by the app's own Compose code, not by
loading the website in a WebView. The website stays as the source of truth for
_curriculum content_ (notes, PYQs, formulas) and for owner-only tooling; it stops being
the renderer for **product UI and static prose**.

Rules for every conversion:

1. **Identical content.** Text must come from the same source, not a paraphrase.
   Where the page is prose, extract it with a generator. Where it is component-driven
   (cards, grids), author the same copy as typed Kotlin data.
2. **One source of truth.** Never hardcode legal text twice. Edit the Next.js page →
   re-run `content-tools/native-policy-pages.mjs` → rebuild the app.
3. **No cliff.** Keep `WebContentScreen` reachable as the fallback for a converted
   route until the native version has been looked at on a device.
4. **Nepali parity.** Any converted screen must read its strings through
   `LocalStrings` where the string is shell-level UI; content prose follows the
   document language (`RnLocale`).

---

## Inventory (26 WebView routes)

| # | Route | Category | Approach | Phase | Status |
|---|---|---|---|---|---|
| 1 | `/legal/cookies` | Legal prose | generator extract | A | **done** |
| 2 | `/legal/purchases` | Legal prose | generator extract | A | **done** |
| 3 | `/legal/data-safety` | Legal prose | generator extract | A | **done** |
| 4 | `/legal/content-rating` | Legal prose | generator extract | A | **done** |
| 5 | `/legal/attribution` | Legal prose | generator extract | A | **done** |
| 6 | `/legal/takedown` | Legal prose | generator extract | A | **done** |
| 7 | `/legal/delete-account` | Legal prose | generator extract | A | **done** |
| 8 | `/about` | Marketing | authored registry | B | **done** |
| 9 | `/features` | Marketing | generated tier matrix | B | **done** |
| 10 | `/how-it-works` | Marketing | authored registry | B | **done** |
| 11 | `/what-it-has` | Marketing | authored registry | B | **done** |
| 12 | `/school` | Marketing | authored registry | B | **done** |
| 13 | `/teachers` | Marketing | authored registry | B | **done** |
| 14 | `/parents` | Marketing | authored registry | B | **done** |
| 15 | `/help` | Support prose | generated from `platform-content.ts` | B | **done** |
| 16 | `/sitemap-page` | Navigation | native route directory | B | **done** |
| 17 | `/plans` | Commerce | native cards + web checkout | C | **done** |
| 18 | `/periodic-table` | Tool | native 118-element grid | C | **done** |
| 19 | `/ad-p-table` | Tool | native 118-element grid | C | **done** |
| 20 | `/blog` | Live data | stays web | D | out of scope |
| 21 | `/neb-updates` | Live data | backend API then native | D | deferred |
| 22 | `/mind-studio` | Web app | stays web | D | out of scope |
| 23 | `/ai/quad` | Owner tool | stays web | D | out of scope |
| 24 | `/admin` | Owner tool | stays web | D | out of scope |
| 25 | `/controller` | Owner tool | stays web | D | out of scope |
| 26 | `web-page?path=…` | Catch-all | stays web (safety net) | D | keep |

Net effect: **19 of 26** WebView routes retired. Verified in code: `RnNavHost` now has
exactly 7 `WebContentScreen` registrations — the `web-page?path=` catch-all plus
`/mind-studio`, `/blog`, `/neb-updates`, `/ai/quad`, `/admin`, `/controller`. The 7 that
stay are live-data or owner tooling, which is the correct boundary.

---

## Phase A — Legal prose (DONE)

**Mechanism.** `content-tools/native-policy-pages.mjs` parses the Next.js JSX of each
legal page into `android-native/app/src/main/assets/policy/pages.json`; the app renders
it with `PolicyScreen(pageId)` — `LazyColumn`, headings, paragraphs, no network.

- Extended the generator from 3 pages (contact/privacy/terms) to **10**.
- Re-routed 7 legal composables in `RnNavHost.kt` from `WebContentScreen` to
  `PolicyScreen`.
- Output: cookies 4 sections, purchases 6, data-safety 5, content-rating 4,
  attribution 5, takedown 6, delete-account 1.

**Acceptance.** `node content-tools/native-policy-pages.mjs` prints all 10 pages with
non-zero sections; `:app:compileDebugKotlin` passes; opening any legal route shows no
WebView, no progress bar, works with the network off.

**Refresh procedure.** Edit `frontend/app/legal/<page>/page.tsx` → re-run the script →
rebuild. Never hand-edit `assets/policy/pages.json`.

---

## Phase B — Marketing and support pages (DONE)

Component-driven pages (`features` has zero `<p>` tags) cannot be extracted; their copy
lives inside mapped arrays. So Phase B introduces an authored registry.

**Delivered so far:**

- `HelpCenterScreen` — FAQ searchable and expandable, grouped by category, with three
  shortcut cards. Data is generated, not hand-copied:
  `content-tools/native-info-pages.ts` imports `helpItems` from
  `frontend/lib/platform-content.ts` (via `tsx`, so a data-shape change fails the
  generator instead of silently shipping an empty screen) and writes
  `android-native/app/src/main/assets/info/help.json` (12 items, 7 categories).
- `NativeSitemapScreen` — a directory of **86 real app routes** in 6 groups. The web
  page lists web routes; a phone user needs the routes the app can actually open.
  Every route was checked against `composable(...)` registrations in `RnNavHost`.
- `RnStrings` gained `helpCenter`, `searchHelp`, `noResults`, `siteDirectory` (EN + NE).
- `npm run native:info` regenerates the help asset.

The renderer/registry design for the remaining marketing pages:

```
ui/screens/info/InfoPageScreen.kt      // renderer: hero, sections, bullet lists, CTA row
ui/screens/info/NativeInfoPages.kt     // typed content: InfoPage(id, title, subtitle, blocks)
```

`InfoBlock` is a small sealed set so a page can mix prose with layout primitives:

```kotlin
sealed interface InfoBlock {
    data class Heading(val text: String) : InfoBlock
    data class Body(val text: String) : InfoBlock
    data class Bullets(val items: List<String>) : InfoBlock
    data class Card(val title: String, val body: String, val icon: String? = null) : InfoBlock
    data class Cta(val label: String, val route: String) : InfoBlock
}
```

Order of work (each one is an independent, shippable commit):

1. ~~`/sitemap-page`~~ — **done** (`NativeSitemapScreen`, authored from the app's own
   route registry; the web version lists web routes a phone cannot open).
2. ~~`/help`~~ — **done** (`HelpCenterScreen`, generated FAQ).
3. ~~`InfoPageScreen` + `NativeInfoPages`~~ — **done**.
4. ~~`/about`, `/features`, `/how-it-works`, `/what-it-has`~~ — **done**.
   `/features` is not authored: the generator parses `SECTIONS` from
   `frontend/lib/core/sections.ts` and the ladder from
   `frontend/lib/core/access-level.ts` into `assets/info/features.json`
   (47 sections × 5 tiers) and `FeaturesScreen` renders the matrix.
5. ~~`/school`, `/teachers`, `/parents`~~ — **done**, all CTAs point at native routes.

**Running total: 16 of 26 WebView routes retired** (7 legal + help + sitemap +
7 marketing). Phase C would bring it to 19.

**Acceptance per page.** No WebView on the route; text matches the website word for
word; every CTA goes to a native route; `:app:compileDebugKotlin` passes.

---

## Phase C — Commerce and tools (DONE)

**`/plans`.** `PlansScreen` renders the five access tiers natively from
`assets/info/plans.json` (generated from `frontend/components/plans/tier-cards.tsx`:
name, audience, feature bullets, CTA). Coverage per tier ("opens N of 47 sections") is
derived from the same `features.json` the Features screen uses, so there is no second
copy of the matrix. There is no in-app checkout — the CTA opens the website in the
browser, which is what keeps the Play listing compliant. Prices are not involved: the
page describes access levels only.

**`/periodic-table` and `/ad-p-table`.** The old native screen held a 30-element sample
and was only an `offlineFallback`, so flipping it would have been a regression. Instead
the generator now extracts all **118 elements** (number, symbol, name, mass, category,
configuration, phase, summary, row, col) from
`frontend/features/lab/components/chemistry-lab.tsx` into `assets/info/elements.json`,
and `PeriodicTable118Screen` renders the real 18-column grid — periods 1–7 plus the
lanthanide and actinide rows — with search, category filter, a detail card and a
"Open the interactive web version" action. The guard refuses to write an asset with
fewer than 110 elements.

---

## Phase D — Deliberately still web

`/blog`, `/neb-updates` (server-driven feeds), `/mind-studio` (canvas app),
`/ai/quad`, `/admin`, `/controller` (owner tooling), and the `web-page?path=` catch-all.
Converting these buys little and costs a lot; they only load for their specific users.

---

## Device verification checklist

The build is green (`:app:assembleDebug`) and all five generated assets are confirmed
inside the APK, but nothing here has been looked at on a device yet — no emulator is
installed on this machine and no phone is attached.

```bash
adb install -r android-native/app/build/outputs/apk/debug/app-debug.apk
```

Walk these in aeroplane mode (they must not need the network):

| Route | Expected |
|---|---|
| `/legal/cookies` … `/legal/takedown` | Title + sections, no WebView progress bar |
| `/legal/delete-account` | 3 paragraphs |
| `/help` | Search narrows the FAQ; a row expands |
| `/sitemap-page` | 86 rows, 6 groups; tapping a row navigates |
| `/about`, `/how-it-works`, `/what-it-has` | Cards + step numbers |
| `/features` | 47 rows, 5 tier cells each, `✓` fills left-to-right |
| `/school`, `/teachers`, `/parents` | Cards; CTAs land on native screens |
| `/plans` | 5 tier cards, "opens N of 47 sections", browser opens on CTA |
| `/periodic-table`, `/ad-p-table` | 18-column grid, lanthanides/actinides labelled |

## Tracking

Regenerate the parity map after each phase:

```bash
node scripts/ci/native-parity-check.mjs   # currently 181/181 sections mapped, 0 stubs
```

Add `webViewRoutes` to that script once Phase B lands, asserting the retired count
only ever grows.

---

## Session addendum — practical manuals + mind maps (2026-12-14)

**Practicals written into the app (offline-first).** `scripts/build/build-practical-corpus.mjs`
now writes BOTH copies from `frontend/lib/practical-syllabus.ts`: the backend API corpus
AND `android-native/app/src/main/assets/info/practical.json` (3 subjects, 59 experiments,
truncation guard at 3 subjects / 50 experiments). `PracticalScreen` renders from the bundled
asset first (aeroplane-mode safe, no spinner, no network); the corpus API remains only as a
fallback if the asset is unreadable. Plus-tier gating unchanged.

**Mind maps — classification tree, for each practical.** Every experiment has a
"📓 Notebook | 🕸 Mind Map" toggle; the Mind Map renders the experiment's full notebook
(Aim → Apparatus → Theory → Procedure → Observation → Calculation → Result → Precautions)
as the AI classification tree (`ChatMarkdown(classificationTree = true)`). The subject page
gains the same toggle showing a units→experiments overview tree. Trees are derived from the
experiment data at render time — all 59 practicals get one, nothing authored per experiment.

**Tests.** `PracticalModelsTest` grew to 7 tests (section order in NEB order, empty
sections produce no dead branches, subject tree lists every unit+experiment) — 7/7 green.
Also repaired pre-existing test-fake compile breakage: `quad` was added to `AiApi` but the
fakes in `AiChatRepositoryTest` / `PageAgentTest` never implemented it.

**Known pre-existing failures (NOT this session):** 5 `CurriculumWave1*` tests fail because
another session's uncommitted `MobileUnits.kt` change added `topics`/`hours`/`introducedIn`
to `MobileUnitDto` while the pinned reflection tests still expect the old field set.

Not yet device-verified.
