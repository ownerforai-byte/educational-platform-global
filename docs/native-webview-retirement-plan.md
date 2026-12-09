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
| 8 | `/about` | Marketing | authored registry | B | planned |
| 9 | `/features` | Marketing | authored registry | B | planned |
| 10 | `/how-it-works` | Marketing | authored registry | B | planned |
| 11 | `/what-it-has` | Marketing | authored registry | B | planned |
| 12 | `/school` | Marketing | authored registry | B | planned |
| 13 | `/teachers` | Marketing | authored registry | B | planned |
| 14 | `/parents` | Marketing | authored registry | B | planned |
| 15 | `/help` | Support prose | generated from `platform-content.ts` | B | **done** |
| 16 | `/sitemap-page` | Navigation | native route directory | B | **done** |
| 17 | `/plans` | Commerce | native cards + web checkout | C | planned |
| 18 | `/periodic-table` | Tool | native screen exists | C | parity check |
| 19 | `/ad-p-table` | Tool | native screen exists | C | parity check |
| 20 | `/blog` | Live data | stays web | D | out of scope |
| 21 | `/neb-updates` | Live data | backend API then native | D | deferred |
| 22 | `/mind-studio` | Web app | stays web | D | out of scope |
| 23 | `/ai/quad` | Owner tool | stays web | D | out of scope |
| 24 | `/admin` | Owner tool | stays web | D | out of scope |
| 25 | `/controller` | Owner tool | stays web | D | out of scope |
| 26 | `web-page?path=…` | Catch-all | stays web (safety net) | D | keep |

Net effect: **19 of 26** WebView routes retired. The 7 that stay are live-data or
owner tooling, which is the correct boundary.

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

## Phase B — Marketing and support pages (IN PROGRESS)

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
3. `InfoPageScreen` + `NativeInfoPages` registry skeleton (renderer for the
   remaining five pages).
4. `/about`, `/features`, `/how-it-works`, `/what-it-has` — copy lifted from the
   Next.js sources into the registry.
5. `/school`, `/teachers`, `/parents` — same, with CTA to `/contact` (native
   `PolicyScreen("contact")` already exists).

**Acceptance per page.** No WebView on the route; text matches the website word for
word; every CTA goes to a native route; `:app:compileDebugKotlin` passes.

---

## Phase C — Commerce and tools

**`/plans`.** Native plan cards driven by a single pricing constant, with the purchase
button opening the website checkout in the external browser (per Play policy: no
in-app sale of digital goods). Entitlement is read from the account, not from the
purchase flow. Blocked on the eSewa merchant product code + secret key.

**`/periodic-table` and `/ad-p-table`.** `PeriodicTableScreen(isAdvanced)` already exists
and is wired as `offlineFallback`. Before flipping it to primary, verify parity: element
detail sheet, category filter, search, CEE/Ad-P mode counts. Flip = swap the two
composables; keep `WebContentScreen` behind a "Full interactive version" action.

---

## Phase D — Deliberately still web

`/blog`, `/neb-updates` (server-driven feeds), `/mind-studio` (canvas app),
`/ai/quad`, `/admin`, `/controller` (owner tooling), and the `web-page?path=` catch-all.
Converting these buys little and costs a lot; they only load for their specific users.

---

## Tracking

Regenerate the parity map after each phase:

```bash
node scripts/ci/native-parity-check.mjs   # currently 181/181 sections mapped, 0 stubs
```

Add `webViewRoutes` to that script once Phase B lands, asserting the retired count
only ever grows.
