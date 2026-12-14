# Features → native: one by one

Goal: every feature that currently resolves to the website gets a native screen.
Features first, content later. Each item is done, built and verified before the next.

Inventory (2026-12-14, from RnNavHost.kt):

| # | Feature | Web path | Route | Status |
|---|---|---|---|---|
| 1 | Diagram Studio | /mind-studio | Routes.MIND_STUDIO | done - compiles (2026-12-14) |
| 2 | Model Quad | /ai/quad | Routes.AI_QUAD | done - compiles (2026-12-14) |
| 3 | Admin Console | /admin | Routes.ADMIN | done - compiles (2026-12-14) |
| 4 | Controller | /controller | Routes.CONTROLLER | todo |

Per-item checklist:
1. Read the web page + its backend endpoints; list what it really does.
2. Add the missing API methods to the native Retrofit surface (AiApi / RnApi + contracts).
3. Write the native Compose screen reusing existing components (SvgFigure, AiSurfaceChrome, OwnerGate…).
4. Replace the WebContentScreen composable with the native one; keep the deep link.
5. Verify: compile the native app, run the closest native test, update this table.
