# android-native — WebView allowlist

Phase 0 leftover from the migration plan (§2.1): any `WebView` usage in the
native app must be an **explicit, documented fallback**, never a default path.

## Current allowlist

Every student journey — auth, syllabus, notes, search, practice, AI tutor — is
native Compose over `/api/*`. The WebView composables that exist are the
shared, hardened chrome in `ui/components/web/WebContentScreen.kt`
(same-origin only, native-chrome UA, session cookie sync, debug off in
release). The entries below are the pages allowed to render through it.

The owner/ quad/admin rows are registered through the generic `web-page`
route (`WebParity.webViewRoutes`) for `ownerOnly` nav items; the lab rows are
registered through the native `Routes.LAB` / `Routes.LAB_TOPIC` destinations.

## Rules for adding an entry

1. **Explicit route only.** A WebView may render exactly one named fallback
   route, listed in the table below with its justification. No generic
   "open URL in app" surface.
2. **Same-origin constraint.** The WebView may only load
   `https://harindrasah.com.np` origins, enforced in code (mirror
   `core/network/RedirectPolicy.kt` same-origin logic) — never arbitrary
   third-party URLs.
3. **Network config already applies.** `network_security_config.xml` (SPKI
   pins, cleartext disabled) and `usesCleartextTraffic=false` cover WebView
   traffic too; do not weaken them for a fallback.
4. **No cookies crossing the boundary.** Native auth uses bearer tokens via
   `data/session/SessionManager` (EncryptedSharedPreferences). A fallback
   WebView must NOT share or mirror session cookies with the native session
   (legacy `WebSessionCookies` pattern is retired by plan §3.2).
5. **Debugging off in release.** `WebView.setWebContentsDebuggingEnabled(false)`
   on release builds (legacy SECURITY.md rule carries over).
6. **Burn-down.** Every entry needs a removal trigger (the native screen that
   replaces it) and an owner. Entries only go down, per plan §2.1.

## Allowlist table

| Route | Justification | Replaced by | Owner | Status |
|-------|---------------|-------------|-------|--------|
| `/ai/quad` | Owner-only four-model comparison desk (plan §1 exception) | Native console screen | Owner | Active |
| `/admin`, `/owner`, `/owner/users`, `/controller` | Owner console surfaces behind OwnerGate (`WebParity.webViewRoutes`) | Native owner rail screens | Owner | Active |
| `/legal/delete-account` | Account-deletion legal flow (`WebParity.webViewRoutes`) | Native screen | Owner | Active |
| `/lab` | Labs hub: full website lab registry (Canvas 2D + Three.js 3D) — a Compose port is a multi-week-per-sim effort with no shared engine (`android-native-labs-decision.md` option (a)) | Curated native port of top 2D labs (burn-down trigger) | Owner | Active (2026-12 parity close-out) |
| `/lab/{id}` (incl. `/lab/3d`, `/lab/bio-3d-organelles`, `/lab/theory`) | Same bridge as the hub; replaces the reduced 5-item native Canvas catalog that over-promised "live" parity | Curated native port (same trigger) | Owner | Active (2026-12 parity close-out) |

Lab entries keep the website's plus-tier gate enforced natively
(`tierGate(Routes.LAB, …)` in `RnNavHost.kt`) — the WebView never widens
access.

## Related decisions pending

- **Labs / mindmaps** (plan Phase 7): 3D labs and SVG mindmaps are the only
  candidates for a retained-WebView fallback. Decision tracked in
  `docs/guides/android-native-labs-decision.md` (Agent 4). If that decision
  lands on "retained WebView", the route(s) get added here under the rules
  above — not before.
