# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (40325 symbols, 101930 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `error-page.tsx` | file | `frontend/components/errors/error-page.tsx:L1` |
| `ErrorPage()` | function | `frontend/components/errors/error-page.tsx:L171` |
| `ErrorPageProps` | class | `frontend/components/errors/error-page.tsx:L150` |
| `ICONS` | file | `frontend/components/errors/error-page.tsx:L42` |
| `QUICK_LINK_ICONS` | file | `frontend/components/errors/error-page.tsx:L58` |
| `TREATMENTS` | file | `frontend/components/errors/error-page.tsx:L67` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `frontend/components/errors/error-page.tsx` — 6 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `error-page.tsx` | file | L1–L41 |
| `ICONS` | file | L42–L57 |
| `QUICK_LINK_ICONS` | file | L58–L66 |
| `TREATMENTS` | file | L67–L149 |
| `ErrorPageProps` | class | L150–L170 |
| `ErrorPage()` | function | L171–L334 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `error-page.tsx` (`frontend/components/errors/error-page.tsx:L1`) → `frontend/app/(app)/ai/error.tsx:L4` (imports_from), `frontend/app/(app)/chat/error.tsx:L4` (imports_from), `frontend/app/(app)/error.tsx:L4` (imports_from), `frontend/app/(app)/graphs/error.tsx:L4` (imports_from), `frontend/app/(app)/lab/error.tsx:L4` (imports_from), `frontend/app/(app)/not-found.tsx:L4` (imports_from), `frontend/app/(app)/notes/error.tsx:L4` (imports_from), `frontend/app/(app)/pyqs/error.tsx:L4` (imports_from), `frontend/app/error.tsx:L4` (imports_from), `frontend/app/(errors)/400/page.tsx:L2` (imports_from), `frontend/app/(errors)/401/page.tsx:L2` (imports_from), `frontend/app/(errors)/403/page.tsx:L2` (imports_from), `frontend/app/(errors)/404/page.tsx:L2` (imports_from), `frontend/app/(errors)/408/page.tsx:L2` (imports_from), `frontend/app/(errors)/429/page.tsx:L2` (imports_from), `frontend/app/(errors)/500/page.tsx:L2` (imports_from), `frontend/app/(errors)/502/page.tsx:L2` (imports_from), `frontend/app/(errors)/503/page.tsx:L2` (imports_from), `frontend/app/(errors)/504/page.tsx:L2` (imports_from), `frontend/app/(errors)/network/page.tsx:L2` (imports_from), `frontend/app/global-error.tsx:L5` (imports_from), `frontend/app/not-found.tsx:L1` (imports_from), `frontend/app/offline/page.tsx:L2` (imports_from), `frontend/components/errors/error-page.tsx:L27` (imports_from), `frontend/components/errors/error-page.tsx:L28` (imports_from), `frontend/components/errors/error-page.tsx:L29` (imports_from), `frontend/components/errors/error-page.tsx:L3` (imports_from), `frontend/components/errors/error-page.tsx:L30` (imports_from), `frontend/components/errors/error-page.tsx:L4` (imports_from), `frontend/components/errors/error-page.tsx:L40` (imports_from), `frontend/components/errors/error-page.tsx:L5` (imports_from), `frontend/components/perf/error-boundary.tsx:L14` (imports_from), `frontend/components/ui/island-error-boundary.tsx:L4` (imports_from), `frontend/tests/components/errors/error-page.test.tsx:L3` (imports_from), `frontend/components/errors/error-page.tsx:L150` (contains), `frontend/components/errors/error-page.tsx:L171` (contains), `frontend/components/errors/error-page.tsx:L42` (contains), `frontend/components/errors/error-page.tsx:L58` (contains), `frontend/components/errors/error-page.tsx:L67` (contains)
- `ICONS` (`frontend/components/errors/error-page.tsx:L42`) → `frontend/components/errors/error-page.tsx:L42` (contains)
- `QUICK_LINK_ICONS` (`frontend/components/errors/error-page.tsx:L58`) → `frontend/components/errors/error-page.tsx:L58` (contains)
- `TREATMENTS` (`frontend/components/errors/error-page.tsx:L67`) → `frontend/components/errors/error-page.tsx:L67` (contains)
- `ErrorPageProps` (`frontend/components/errors/error-page.tsx:L150`) → `frontend/components/errors/error-page.tsx:L152` (references), `frontend/components/errors/error-page.tsx:L150` (contains)
- `ErrorPage()` (`frontend/components/errors/error-page.tsx:L171`) → `frontend/app/(app)/ai/error.tsx:L22` (calls), `frontend/app/(app)/chat/error.tsx:L22` (calls), `frontend/app/(app)/error.tsx:L22` (calls), `frontend/app/(app)/graphs/error.tsx:L22` (calls), `frontend/app/(app)/lab/error.tsx:L22` (calls), `frontend/app/(app)/not-found.tsx:L24` (calls), `frontend/app/(app)/notes/error.tsx:L22` (calls), `frontend/app/(app)/pyqs/error.tsx:L22` (calls), `frontend/app/error.tsx:L21` (calls), `frontend/app/(errors)/400/page.tsx:L11` (calls), `frontend/app/(errors)/401/page.tsx:L11` (calls), `frontend/app/(errors)/403/page.tsx:L11` (calls), `frontend/app/(errors)/404/page.tsx:L11` (calls), `frontend/app/(errors)/408/page.tsx:L11` (calls), `frontend/app/(errors)/429/page.tsx:L11` (calls), `frontend/app/(errors)/500/page.tsx:L11` (calls), `frontend/app/(errors)/502/page.tsx:L11` (calls), `frontend/app/(errors)/503/page.tsx:L11` (calls), `frontend/app/(errors)/504/page.tsx:L11` (calls), `frontend/app/(errors)/network/page.tsx:L11` (calls), `frontend/app/global-error.tsx:L25` (calls), `frontend/app/not-found.tsx:L4` (calls), `frontend/app/offline/page.tsx:L11` (calls), `frontend/components/errors/error-page.tsx:L177` (calls), `frontend/components/errors/error-page.tsx:L178` (calls), `frontend/components/errors/error-page.tsx:L183` (calls), `frontend/components/errors/error-page.tsx:L202` (calls), `frontend/components/errors/error-page.tsx:L210` (calls), `frontend/components/perf/error-boundary.tsx:L97` (calls), `frontend/components/ui/island-error-boundary.tsx:L37` (calls), `frontend/app/(app)/ai/error.tsx:L4` (imports), `frontend/app/(app)/chat/error.tsx:L4` (imports), `frontend/app/(app)/error.tsx:L4` (imports), `frontend/app/(app)/graphs/error.tsx:L4` (imports), `frontend/app/(app)/lab/error.tsx:L4` (imports), `frontend/app/(app)/not-found.tsx:L4` (imports), `frontend/app/(app)/notes/error.tsx:L4` (imports), `frontend/app/(app)/pyqs/error.tsx:L4` (imports), `frontend/app/error.tsx:L4` (imports), `frontend/app/(errors)/400/page.tsx:L2` (imports), `frontend/app/(errors)/401/page.tsx:L2` (imports), `frontend/app/(errors)/403/page.tsx:L2` (imports), `frontend/app/(errors)/404/page.tsx:L2` (imports), `frontend/app/(errors)/408/page.tsx:L2` (imports), `frontend/app/(errors)/429/page.tsx:L2` (imports), `frontend/app/(errors)/500/page.tsx:L2` (imports), `frontend/app/(errors)/502/page.tsx:L2` (imports), `frontend/app/(errors)/503/page.tsx:L2` (imports), `frontend/app/(errors)/504/page.tsx:L2` (imports), `frontend/app/(errors)/network/page.tsx:L2` (imports), `frontend/app/global-error.tsx:L5` (imports), `frontend/app/not-found.tsx:L1` (imports), `frontend/app/offline/page.tsx:L2` (imports), `frontend/components/perf/error-boundary.tsx:L14` (imports), `frontend/components/ui/island-error-boundary.tsx:L4` (imports), `frontend/tests/components/errors/error-page.test.tsx:L3` (imports), `frontend/components/errors/error-page.tsx:L171` (contains), `CORE_FILES.md:L88` (references)

---

## Summary

- Files cataloged: 1
- Unique symbols: 6
- Quick lookup: 6 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

